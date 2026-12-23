import { build, type Plugin } from 'esbuild'
import * as path from 'node:path'
import type { Page } from 'playwright'
import type {
  IExchangeMetadata,
  INetworkMetadata,
  ITokenMetadata,
  IWalletMetadata,
} from '../../packages/common/src/types.ts'
import { spread } from './browser.ts'
import type {
  DynamicName,
  lookUp,
  LookupCase,
} from './browser/lookups-page.tsx'
import { type Install, packageDir } from './packages.ts'
import { type Result, saveReport } from './report.ts'

declare global {
  interface Window {
    lookUp: typeof lookUp
  }
}

interface Metadata {
  tokens: ITokenMetadata[]
  networks: INetworkMetadata[]
  wallets: IWalletMetadata[]
  exchanges: IExchangeMetadata[]
}

const alternateCase = (text: string) =>
  [...text]
    .map((char, i) => (i % 2 ? char.toLowerCase() : char.toUpperCase()))
    .join('')

const spellings = (text: string) => [
  text,
  text.toLowerCase(),
  text.toUpperCase(),
  alternateCase(text),
  text.replaceAll(' ', '-'),
  text.replaceAll('-', ' '),
]

// The last ones find something by accident in a plain object used as a map.
const UNKNOWN = [
  '',
  ' ',
  'unknown',
  'BTC ',
  'undefined',
  '__proto__',
  'constructor',
  'toString',
  'hasOwnProperty',
]

const STYLED = {
  variant: 'branded',
  size: 40,
  color: 'red',
  className: 'icon',
  style: { opacity: 0.5 },
  'aria-label': 'label',
}

const createCases = (metadata: Metadata): LookupCase[] => {
  const { tokens, networks, wallets, exchanges } = metadata
  const cases = new Map<string, LookupCase>()
  const add = (component: DynamicName, ...steps: LookupCase['steps']) =>
    cases.set(JSON.stringify([component, steps]), { component, steps })
  const addText = (component: DynamicName, prop: string, text?: string) => {
    if (text === undefined) return
    for (const value of spellings(text)) add(component, { [prop]: value })
  }

  for (const { symbol, id, name, addresses } of tokens) {
    addText('TokenIcon', 'symbol', symbol)
    add('TokenIcon', { id })
    add('TokenIcon', { name })
    for (const [network, address] of Object.entries(addresses)) {
      if (!address) continue
      add('TokenIcon', { address, network })
      add('TokenIcon', { address: address.toLowerCase(), network })
      add('TokenIcon', { address: address.toUpperCase(), network })
      add('TokenIcon', { address, network: network.toUpperCase() })
      add('TokenIcon', { address, network: 'unknown' })
      add('TokenIcon', { address })
    }
  }
  for (const { id, name, shortName, chainId, caip2id } of networks) {
    addText('NetworkIcon', 'id', id)
    addText('NetworkIcon', 'id', name)
    addText('NetworkIcon', 'name', id)
    addText('NetworkIcon', 'name', name)
    addText('NetworkIcon', 'name', shortName)
    addText('NetworkIcon', 'caip2id', caip2id)
    add('NetworkIcon', { chainId })
    add('NetworkIcon', { chainId: String(chainId) })
  }
  for (const [component, entries] of [
    ['WalletIcon', wallets],
    ['ExchangeIcon', exchanges],
  ] as const) {
    for (const { id, name } of entries) {
      for (const text of [id, name]) {
        addText(component, 'id', text)
        addText(component, 'name', text)
      }
    }
  }

  const props = {
    TokenIcon: ['symbol', 'id', 'name'],
    NetworkIcon: ['name', 'id', 'chainId', 'caip2id'],
    WalletIcon: ['name', 'id'],
    ExchangeIcon: ['name', 'id'],
  } satisfies Record<DynamicName, string[]>
  for (const [component, names] of Object.entries(props)) {
    add(component as DynamicName, {})
    for (const name of names) {
      for (const value of UNKNOWN) {
        add(component as DynamicName, { [name]: value })
      }
    }
  }
  for (const value of UNKNOWN) {
    add('TokenIcon', { address: value, network: 'ethereum' })
    add('TokenIcon', { address: value, network: value })
  }
  for (const chainId of [0, -1, 999999999]) add('NetworkIcon', { chainId })

  // Which prop wins when there are several.
  const [token, otherToken] = tokens as [ITokenMetadata, ITokenMetadata]
  const [network, otherNetwork] = networks as [
    INetworkMetadata,
    INetworkMetadata,
  ]
  add('TokenIcon', { symbol: token.symbol, id: otherToken.id })
  add('TokenIcon', {
    symbol: token.symbol,
    address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
    network: 'ethereum',
  })
  add('NetworkIcon', { name: network.name, chainId: 1 })
  add('NetworkIcon', { chainId: 1, caip2id: 'eip155:137' })
  add('NetworkIcon', { caip2id: 'eip155:137', id: otherNetwork.id })
  add('WalletIcon', { name: wallets[0]!.name, id: wallets[1]!.id })
  add('ExchangeIcon', { name: exchanges[0]!.name, id: exchanges[1]!.id })

  for (const props of [STYLED, { fallback: undefined }]) {
    for (const symbol of ['BTC', 'unknown']) {
      add('TokenIcon', { symbol, ...props })
      add('NetworkIcon', { name: symbol, ...props })
    }
    add('NetworkIcon', { chainId: 1, ...props })
    add('WalletIcon', { id: 'metamask', ...props })
    add('ExchangeIcon', { id: 'uniswap', ...props })
  }

  // A mounted component whose props change.
  for (const [component, a, b, unknown] of [
    ['TokenIcon', { symbol: 'btc' }, { symbol: 'eth' }, { symbol: 'unknown' }],
    [
      'TokenIcon',
      {
        address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
        network: 'ethereum',
      },
      { symbol: 'btc' },
      { address: 'unknown', network: 'ethereum' },
    ],
    ['NetworkIcon', { name: 'ethereum' }, { chainId: 137 }, { chainId: -1 }],
    ['WalletIcon', { id: 'metamask' }, { name: 'rainbow' }, { id: 'unknown' }],
    ['ExchangeIcon', { id: 'uniswap' }, { name: 'binance' }, { id: 'unknown' }],
  ] as const) {
    add(component, a, b, a)
    add(component, a, unknown, a)
    add(component, a, unknown, b)
    add(component, unknown, a, unknown)
    add(component, a, { ...a, ...STYLED }, { ...b, ...STYLED }, b)
  }
  // The symbol must not find the icon that the address before it loaded.
  const usdt = '0xdac17f958d2ee523a2206206994597c13d831ec7'
  cases.set('symbol like a loaded address', {
    component: 'TokenIcon',
    steps: [
      { address: usdt, network: 'ethereum' },
      { symbol: `ethereum:${usdt}` },
    ],
    remount: true,
  })
  return [...cases.values()]
}

/**
 * Replaces each icon with an element that shows which icon it is. Like the icon,
 * it renders nothing for a variant it doesn't have. A stub takes a moment to
 * load, because React skips states that end before it can draw them.
 */
const stubIcons: Plugin = {
  name: 'stub-icons',
  setup: ({ onLoad }) =>
    onLoad(
      { filter: /\/dist\/icons\/\w+\/[A-Z][^/]*\.js$/ },
      async ({ path: file }) => {
        const { __iconNode } = await import(file)
        const variants = Object.keys(__iconNode)
        return {
          resolveDir: path.dirname(file),
          contents: `
        import { createElement, forwardRef } from 'react'
        window.loading = (window.loading ?? 0) + 1
        await new Promise((resolve) => setTimeout(resolve, 20))
        window.loading--
        export const __iconNode = ${JSON.stringify(
          Object.fromEntries(variants.map((variant) => [variant, []])),
        )}
        export default forwardRef(({ children, fallback, ...props }, ref) =>
          __iconNode[props.variant ?? '${variants[0]}']
            ? createElement('i', {
                ref,
                'data-icon': '${path.basename(file, '.js')}',
                'data-props': JSON.stringify(
                  Object.fromEntries(Object.entries(props).sort())),
              })
            : null)`,
        }
      },
    ),
}

/** Whether `states` skips some of the `allowed` states but adds none. */
const isShortcut = (states: string[], allowed: string[]) => {
  let next = 0
  for (const state of allowed) if (state === states[next]) next++
  return next === states.length
}

export const lookups = async (
  reference: Install,
  candidate: Install,
): Promise<Result> => {
  const metadata: Metadata = await import(
    path.join(packageDir(reference, 'common'), 'dist/index.js')
  )
  const dynamic = (install: Install) =>
    path.join(packageDir(install, 'react'), 'dist/dynamic/index.js')
  const script = await build({
    entryPoints: [path.join(import.meta.dirname, 'browser/lookups-page.tsx')],
    alias: { reference: dynamic(reference), candidate: dynamic(candidate) },
    bundle: true,
    write: false,
    format: 'esm',
    target: 'esnext',
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"development"' },
    plugins: [stubIcons],
  })
  const files = {
    '/index.html':
      '<!doctype html><script type="module" src="/page.js"></script>',
    '/page.js': script.outputFiles[0]!.text,
  }

  const cases = createCases(metadata)
  const lookUpBoth = (page: Page, chunk: LookupCase[]) =>
    page.evaluate(async (chunk) => {
      const before = await window.lookUp('reference', chunk)
      const after = await window.lookUp('candidate', chunk)
      return before.map((reference, i) => ({ reference, candidate: after[i]! }))
    }, chunk)
  const single = cases.filter(({ steps }) => steps.length === 1)
  const changing = cases.filter(({ steps }) => steps.length > 1)
  const results = [
    ...(await spread('chromium', files, single, 500, lookUpBoth)),
    // A new page per case, because an icon that was loaded before shows without
    // the states in between.
    ...(await spread('chromium', files, changing, 1, async (page, chunk) => {
      await page.reload()
      return lookUpBoth(page, chunk)
    })),
  ]
  const ordered = [...single, ...changing]

  const failures = results.flatMap(({ reference, candidate }, i) => {
    const { component, steps } = ordered[i]!
    const found: string[] = []
    const report = (step: number, moment: string, a?: string, b?: string) => {
      const props = steps.slice(0, step + 1).map((s) => JSON.stringify(s))
      found.push(
        `${component} ${props.join(' then ')}, ${moment}: ${a} became ${b}`,
      )
    }
    if (reference.server !== candidate.server) {
      report(0, 'server', reference.server, candidate.server)
    }
    reference.steps.forEach((a, step) => {
      const b = candidate.steps[step]!
      if (b.states.at(-1) !== a.states.at(-1)) {
        report(step, 'final', a.states.at(-1), b.states.at(-1))
      } else if (!isShortcut(b.states, a.states)) {
        report(step, 'states', a.states.join(' → '), b.states.join(' → '))
      }
      if (b.ref !== a.ref) report(step, 'ref', a.ref, b.ref)
    })
    return found
  })
  saveReport('lookups', failures)

  const resolved = results.filter(({ reference }) =>
    reference.steps[0]!.states.at(-1)!.includes('data-icon'),
  )
  return {
    failures,
    summary: `${cases.length} lookups, ${resolved.length} find an icon in the reference and the rest show the fallback`,
  }
}
