// Breaks a copy of the reference on purpose and expects each check to notice.
import { execFileSync } from 'node:child_process'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { api } from './api.ts'
import { ids } from './ids.ts'
import { lookups } from './lookups.ts'
import { prepareReference, WORK_DIR } from './packages.ts'
import { props } from './props.ts'
import { render } from './render.ts'

interface Break {
  name: string
  file: string
  replace: [string | RegExp, string]
  expected: RegExp
}

const BREAKS: Record<'render' | 'api' | 'props' | 'lookups' | 'ids', Break[]> =
  {
    render: [
      {
        name: 'a path coordinate in a core SVG',
        file: 'core/dist/svgs/tokens/branded/BTC.svg.js',
        replace: ['18.763', '18.863'],
        expected: /^tokens\/branded\/BTC at 24 px .* different pixels/,
      },
      {
        name: 'a missing core SVG',
        file: 'core/dist/svgs/tokens/mono/BTC.svg.js',
        replace: [/'<svg[^']*'/, `''`],
        expected: /^tokens\/mono\/BTC .* missing/,
      },
      {
        name: 'a path coordinate in a React icon',
        file: 'react/dist/icons/tokens/TokenBTC.js',
        replace: ['18.763', '18.863'],
        expected: /^TokenBTC branded at 24 px .* different pixels/,
      },
      {
        name: 'a mono icon that lost currentColor',
        file: 'react/dist/icons/tokens/TokenBTC.js',
        replace: ['currentColor', '#000'],
        expected: /^TokenBTC mono at 24 px .* different pixels/,
      },
      {
        name: 'a core export that returns another icon',
        file: 'core/dist/index.js',
        replace: ['SOL as TokenBrandedSOL', 'BTC as TokenBrandedSOL'],
        expected: /^TokenBrandedSOL at 24 px .* different pixels/,
      },
      {
        name: 'a removed clip path around the whole icon',
        file: 'core/dist/svgs/tokens/background/BTC.svg.js',
        replace: [/ clip-path="[^"]*"/, ''],
        expected: /^tokens\/background\/BTC .* different pixels inline/,
      },
      {
        name: 'an import path that returns another icon than the package root',
        file: 'react/package.json',
        replace: [
          '"./icons/tokens/*": {',
          `"./icons/tokens/TokenSOL": {
          "types": "./dist/icons/tokens/TokenBTC.d.ts",
          "import": "./dist/icons/tokens/TokenBTC.js"
        },
        "./icons/tokens/*": {`,
        ],
        expected:
          /^icons\/tokens\/TokenSOL branded at 24 px .* different pixels/,
      },
    ],
    api: [
      {
        name: 'a removed export',
        file: 'react/dist/index.js',
        replace: [/TokenETH\b/, 'TokenRenamed'],
        expected: /web3icons\/react › exports › TokenETH: .* became undefined/,
      },
      {
        name: 'a removed type',
        file: 'react/dist/types.d.ts',
        replace: ['export type WalletIconProps', 'export type Renamed'],
        expected: /the type of WalletIconProps is missing/,
      },
      {
        name: 'a changed prop type',
        file: 'react/dist/types.d.ts',
        replace: ['chainId: number | string', 'chainId: number'],
        expected: /the type of NetworkIconProps is different/,
      },
      {
        name: 'a prop the fixture uses',
        file: 'react/dist/types.d.ts',
        replace: ['size?: number | string', 'size?: number'],
        expected:
          /^fixture, candidate: .*'string' is not assignable to type 'number'/,
      },
      {
        name: 'a lost use client',
        file: 'react/dist/dynamic/TokenIcon.js',
        replace: [/['"]use client['"];?/, ''],
        expected: /TokenIcon\.js lost 'use client'/,
      },
      {
        name: 'a changed metadata value',
        file: 'common/dist/metadata/tokens.js',
        replace: ['marketCapRank: 1648', 'marketCapRank: 1'],
        expected:
          /^metadata › @web3icons\/common › tokens › \d+ › marketCapRank/,
      },
      {
        name: 'a changed metadata value on a subpath only',
        file: 'common/dist/metadata/index.js',
        replace: [
          /export \{ tokens \} from .*/,
          `import { tokens as all } from './tokens.js'
        export const tokens = all.map((token) => ({ ...token, name: 'x' }))`,
        ],
        expected:
          /^metadata › @web3icons\/common\/metadata › tokens › 0 › name/,
      },
      {
        name: 'a changed package.json field',
        file: 'core/package.json',
        replace: ['"sideEffects": false', '"sideEffects": true'],
        expected: /^package\.json › core › sideEffects/,
      },
    ],
    props: [
      {
        name: 'an ignored size',
        file: 'react/dist/BaseIcon.js',
        replace: [/('svg',[^]*?)width: size/, '$1width: 24'],
        expected:
          /^icons\/tokens\/TokenADA mono with .* width="40".* became .* width="24"/,
      },
      {
        name: 'a dropped ref',
        file: 'react/dist/BaseIcon.js',
        replace: [/('svg',\s*\{\s*)ref: ref,/, '$1'],
        expected: /^TokenADA mono with .*, ref set.* became .*, ref not set/,
      },
      {
        name: 'dropped rest props',
        file: 'react/dist/createWeb3Icon.js',
        replace: [
          '{ fallback, ...props, ref }',
          '{ fallback, size: props.size, className: props.className, ref }',
        ],
        expected:
          /^TokenADA mono with .*aria-label="label".*1 clicks.* became (?!.*aria-label).*0 clicks/,
      },
      {
        name: 'an ignored className',
        file: 'react/dist/BaseIcon.js',
        replace: ['`web3icons ${props.className}`', "'web3icons'"],
        expected:
          /^TokenADA mono with .*class="web3icons custom".* became .*class="web3icons"/,
      },
    ],
    lookups: [
      {
        name: 'a wrong icon for one token',
        file: 'common/dist/metadata/tokens.js',
        replace: [`filePath: 'token:BTC'`, `filePath: 'token:ETH'`],
        expected: /"btc"}, final: .*TokenBTC.* became .*TokenETH/,
      },
      {
        name: 'a lookup that depends on letter case',
        file: 'react/dist/utils/find-metadata.js',
        replace: ['value.toLowerCase()', 'value'],
        expected: /"ETH"}, final: .*TokenETH.* became .*fallback/,
      },
      {
        name: 'an icon that ignores changed props',
        file: 'react/dist/dynamic/DynamicIcon.js',
        replace: [
          '[type, metadata]',
          `type === 'exchange' ? [] : [type, metadata]`,
        ],
        expected:
          /then {"name":"binance"}, final: .*Binance.* became .*Uniswap/,
      },
      {
        name: 'a fallback that flashes between two icons',
        file: 'react/dist/dynamic/DynamicIcon.js',
        replace: [
          'loadIcon(type, metadata)',
          'setIcon(null)\n      loadIcon(type, metadata)',
        ],
        expected:
          /^NetworkIcon {"name":"ethereum"} then {"chainId":137}, states: .* became .* → .*fallback.* → /,
      },
    ],
    ids: [
      {
        name: 'an id that names something else in another icon',
        file: 'core/dist/svgs/tokens/background/BTC.svg.js',
        replace: ['id="BTC__a"', 'id="SOL__c"'],
        expected:
          /^core: SOL__c is shared by different drawings: .*tokens\/background\/BTC/,
      },
      {
        name: 'the same in single quotes after a line break',
        file: 'core/dist/svgs/tokens/background/ADA.svg.js',
        replace: [' id="ADA__a"', `\\nid=\\'SOL__c\\'`],
        expected:
          /^core: SOL__c is shared by different drawings: .*tokens\/background\/ADA/,
      },
      {
        name: 'the same in a React icon',
        file: 'react/dist/icons/tokens/TokenADA.js',
        replace: [/(\bid: ['"])ADA__a/, '$1SOL__c'],
        expected:
          /^react: SOL__c is shared by different drawings: .*TokenADA background/,
      },
      {
        name: 'an id that names the same content in another icon',
        file: 'core/dist/svgs/tokens/background/OSMO.svg.js',
        replace: [/OSMO__a/g, 'ETH__a'],
        expected:
          /^core: ETH__a is shared by different drawings: .*tokens\/background\/OSMO/,
      },
      {
        name: 'a pair of icons that shares more ids than before',
        file: 'core/dist/svgs/networks/background/apechain.svg.js',
        replace: [/apechain__a/g, 'ETH__a'],
        expected:
          /^core: networks\/background\/apechain and tokens\/background\/ETH share 1 ids, 0 before/,
      },
    ],
  }

const reference = await prepareReference()
const broken = path.join(WORK_DIR, 'broken')
fs.rmSync(broken, { recursive: true, force: true })
execFileSync('cp', ['-R', reference, broken])
for (const { name, file, replace } of Object.values(BREAKS).flat()) {
  const target = path.join(broken, 'node_modules/@web3icons', file)
  const before = fs.readFileSync(target, 'utf8')
  const after = before.replace(...(replace as [string, string]))
  if (after === before) throw new Error(`Nothing to break: ${name} in ${file}`)
  fs.writeFileSync(target, after)
}

const icons = [
  ...['tokens/branded/BTC', 'tokens/mono/BTC', 'TokenBTC'],
  ...['tokens/background/BTC', 'TokenBrandedSOL', 'TokenSOL'],
]
const results = {
  render: await render(reference, broken, { icons }),
  api: await api(reference, broken),
  props: await props(reference, broken),
  lookups: await lookups(reference, broken),
  ids: await ids(reference, broken),
}
fs.rmSync(broken, { recursive: true, force: true })

let failed = false
for (const check of Object.keys(results) as (keyof typeof results)[]) {
  for (const { name, expected } of BREAKS[check]) {
    const failure = results[check].failures.find((text) => expected.test(text))
    failed ||= !failure
    console.log(`${failure ? 'ok    ' : 'NOT OK'} ${check}: ${name}`)
    if (failure) console.log(`       ${failure.slice(0, 160)}`)
  }
}
process.exit(failed ? 1 : 0)
