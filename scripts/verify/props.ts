import { build } from 'esbuild'
import * as path from 'node:path'
import { spread } from './browser.ts'
import type { checkProps } from './browser/props-page.tsx'
import { subpaths } from './icons.ts'
import type { Install } from './packages.ts'
import { type Result, saveReport } from './report.ts'

declare global {
  interface Window {
    checkProps: typeof checkProps
  }
}

const PARTS = 20

export const props = async (
  reference: Install,
  candidate: Install,
): Promise<Result> => {
  const modules = Object.entries({ reference, candidate }).map(
    ([side, install]) => {
      const entries = subpaths(install, 'react').filter(
        ([subpath]) => subpath !== 'dynamic',
      )
      return {
        imports: entries.map(
          ([, file], i) => `import * as ${side}${i} from '${file}'`,
        ),
        object: `${side}: { ${entries.map(([subpath], i) => `'${subpath}': ${side}${i}`)} }`,
      }
    },
  )
  const page = path.join(import.meta.dirname, 'browser/props-page.tsx')
  const script = await build({
    stdin: {
      resolveDir: import.meta.dirname,
      contents: [
        ...modules.flatMap(({ imports }) => imports),
        `import '${page}'`,
        `window.modules = { ${modules.map(({ object }) => object)} }`,
      ].join('\n'),
    },
    bundle: true,
    write: false,
    minify: true,
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const files = {
    '/index.html': '<!doctype html><script src="/page.js"></script>',
    '/page.js': script.outputFiles[0]!.text,
  }

  const results = await spread(
    'chromium',
    files,
    Array.from({ length: PARTS }, (_, part) => part),
    1,
    async (page, [part]) => [
      await page.evaluate(([part, parts]) => window.checkProps(part, parts), [
        part!,
        PARTS,
      ] as const),
    ],
  )
  const failures = results.flatMap((result) => result.failures)
  saveReport('props', failures)
  const sum = (key: 'components' | 'cases') =>
    results.reduce((total, result) => total + result[key], 0)
  return {
    failures,
    summary: `${sum('components')} components with ${sum('cases')} variants, each with 3 sets of props`,
  }
}
