import * as esbuild from 'esbuild'
import * as path from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium, type Browser } from 'playwright'
import React from 'react'
import * as vite from 'vite'
import { type Files, openPage } from './browser.ts'
import type { Install } from './packages.ts'
import { change, kb, type Result, saveReport, table } from './report.ts'

const EXTERNAL = ['react', 'react/jsx-runtime', 'react-dom']

interface Case {
  name: string
  entry: string
  props?: Record<string, unknown>
}

const CASES: Case[] = [
  {
    name: 'One icon, direct path',
    entry: `export { default as Icon } from '@web3icons/react/icons/tokens/TokenBTC'`,
  },
  {
    name: 'One icon, package root',
    entry: `export { TokenBTC as Icon } from '@web3icons/react'`,
  },
  {
    name: 'One icon, core',
    entry: `export { TokenBrandedBTC as svg } from '@web3icons/core'`,
  },
  ...[
    { component: 'TokenIcon', props: { symbol: 'BTC' } },
    {
      name: 'TokenIcon by address',
      component: 'TokenIcon',
      props: {
        address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
        network: 'ethereum',
      },
    },
    { component: 'NetworkIcon', props: { name: 'ethereum' } },
    {
      component: 'WalletIcon',
      props: { name: 'metamask', variant: 'branded' },
    },
    { component: 'ExchangeIcon', props: { name: 'uniswap' } },
  ].map(({ component, name = component, props }) => ({
    name,
    entry: `export { ${component} as Icon } from '@web3icons/react/dynamic'`,
    props,
  })),
]

interface Bundle {
  files: Files
  entry: string
  /** The chunks each chunk imports statically. */
  imports: Record<string, string[]>
}

const withEsbuild = async (
  install: Install,
  entry: string,
): Promise<Bundle> => {
  const { outputFiles, metafile } = await esbuild.build({
    stdin: { contents: entry, resolveDir: install },
    absWorkingDir: install,
    outdir: 'out',
    bundle: true,
    minify: true,
    splitting: true,
    format: 'esm',
    external: EXTERNAL,
    metafile: true,
    write: false,
  })
  const url = (file: string) => `/${path.basename(file)}`
  return {
    files: Object.fromEntries(outputFiles.map((f) => [url(f.path), f.text])),
    entry: url(
      Object.entries(metafile.outputs).find(
        ([, output]) => output.entryPoint === '<stdin>',
      )![0],
    ),
    imports: Object.fromEntries(
      Object.entries(metafile.outputs).map(([file, { imports }]) => [
        url(file),
        imports
          .filter(
            ({ kind, external }) => kind === 'import-statement' && !external,
          )
          .map((imported) => url(imported.path)),
      ]),
    ),
  }
}

const withVite = async (install: Install, entry: string): Promise<Bundle> => {
  const input = path.join(install, 'bundle-entry.js')
  const result = (await vite.build({
    root: install,
    configFile: false,
    logLevel: 'error',
    plugins: [
      {
        name: 'entry',
        load: (id) => (id === input ? entry : undefined),
        resolveId: (id) => (id === input ? id : undefined),
      },
    ],
    build: {
      write: false,
      rollupOptions: {
        input,
        external: EXTERNAL,
        preserveEntrySignatures: 'strict',
      },
    },
  })) as vite.Rollup.RollupOutput
  const chunks = result.output.filter((output) => output.type === 'chunk')
  return {
    files: Object.fromEntries(chunks.map((c) => [`/${c.fileName}`, c.code])),
    entry: `/${chunks.find((chunk) => chunk.isEntry)!.fileName}`,
    imports: Object.fromEntries(
      chunks.map((chunk) => [
        `/${chunk.fileName}`,
        chunk.imports
          .filter((file) => !EXTERNAL.includes(file))
          .map((file) => `/${file}`),
      ]),
    ),
  }
}

const reachable = ({ entry, imports }: Bundle) => {
  const found = new Set([entry])
  for (const file of found) imports[file]!.forEach((next) => found.add(next))
  return [...found]
}

const measure = (files: Files, names: string[]) => ({
  raw: names.reduce((sum, name) => sum + Buffer.byteLength(files[name]!), 0),
  gzip: names.reduce((sum, name) => sum + gzipSync(files[name]!).length, 0),
  files: names.length,
})

const bundleReact = async () => {
  const { outputFiles } = await esbuild.build({
    entryPoints: { react: 'react', 'react-dom': 'react-dom/client' },
    absWorkingDir: import.meta.dirname,
    outdir: 'vendor',
    bundle: true,
    format: 'esm',
    splitting: true,
    write: false,
  })
  const files: Files = Object.fromEntries(
    outputFiles.map((f) => [`/vendor/${path.basename(f.path)}`, f.text]),
  )
  // React is CommonJS, so its bundle has only a default export.
  files['/vendor/react-named.js'] = `
    import React from './react.js'
    export default React
    export const { ${Object.keys(React).join(', ')} } = React`
  return files
}

/** Shows the icon in a browser and lists the files it asked for until then. */
const loadFirstIcon = async (
  browser: Browser,
  bundle: Bundle,
  vendor: Files,
  props: Record<string, unknown> = {},
) => {
  const html = `<!doctype html><div id="root"></div>
    <script type="importmap">
      { "imports": { "react": "/vendor/react-named.js" } }
    </script>
    <script type="module">
      import * as entry from '${bundle.entry}'
      import { createElement } from 'react'
      import client from '/vendor/react-dom.js'
      const root = document.getElementById('root')
      if (entry.svg) root.innerHTML = entry.svg.default
      else client.createRoot(root).render(
        createElement(entry.Icon, ${JSON.stringify(props)}))
    </script>`
  const requested = new Set<string>()
  const page = await openPage(
    browser,
    'http://bundle.test',
    { ...vendor, ...bundle.files, '/index.html': html },
    (file) => {
      if (file in bundle.files) requested.add(file)
    },
  )
  await page.waitForSelector('#root svg *', {
    state: 'attached',
    timeout: 5000,
  })
  await page.context().close()
  return [...requested]
}

export const bundle = async (
  reference: Install,
  candidate: Install,
): Promise<Result> => {
  const vendor = await bundleReact()
  const browser = await chromium.launch()
  const measureCase = async (
    bundler: typeof withVite,
    install: Install,
    { entry, props }: Case,
  ) => {
    const built = await bundler(install, entry)
    const requested = await loadFirstIcon(browser, built, vendor, props)
    return {
      entry: measure(built.files, reachable(built)),
      firstIcon: measure(built.files, requested),
    }
  }

  const rows: string[][] = []
  const report: unknown[] = []
  try {
    for (const [bundler, build] of Object.entries({
      esbuild: withEsbuild,
      Vite: withVite,
    })) {
      for (const testCase of CASES) {
        const [before, after] = await Promise.all([
          measureCase(build, reference, testCase),
          measureCase(build, candidate, testCase),
        ])
        report.push({ bundler, name: testCase.name, before, after })
        for (const [label, moment] of [
          ['entry', 'entry'],
          ['first icon', 'firstIcon'],
        ] as const) {
          const a = before[moment]
          const b = after[moment]
          rows.push([
            `${testCase.name}, ${bundler}, ${label}`,
            `${kb(a.raw)} (${kb(a.gzip)})`,
            `${kb(b.raw)} (${kb(b.gzip)})`,
            `${change(a.raw, b.raw)} (${change(a.gzip, b.gzip)})`,
            a.files === b.files ? `${a.files}` : `${a.files} to ${b.files}`,
          ])
        }
      }
    }
  } finally {
    await browser.close()
  }
  saveReport('bundle', report)
  return {
    failures: [],
    summary: table(
      ['Bundle, raw (gzip)', 'Reference', 'Candidate', 'Change', 'Files'],
      rows,
    ),
  }
}
