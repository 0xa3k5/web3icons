import fs from 'fs'
import path from 'path'
import type {
  INetworkMetadata,
  ITokenMetadata,
  TMetadata,
} from '@web3icons/common'
import { partIndex } from '../../../packages/react/src/dynamic/lookup'
import {
  EXCHANGES_METADATA_PATH,
  LOOKUP_TABLES_OUT_DIR,
  NETWORKS_METADATA_PATH,
  ROOT_REACT,
  TOKENS_METADATA_PATH,
  WALLETS_METADATA_PATH,
} from '../../constants'
import { toPascalCase } from '../../utils'

/**
 * More entries per part mean fewer requests on a page with many icons. Fewer
 * entries mean less to load before the first icon.
 */
const ENTRIES_PER_PART = 100

interface Entry {
  /** What a user passes to find the icon. It decides the part. */
  text: string
  key: string
  icon: string
}

const readMetadata = <T extends TMetadata>(file: string): T[] =>
  JSON.parse(fs.readFileSync(file, 'utf-8'))

/** The path of the icon component that `filePath` names, such as `tokens/TokenBTC`. */
const iconPath = ({ filePath }: TMetadata) => {
  const [type, name] = filePath.split(':') as [string, string]
  const componentName =
    type === 'token'
      ? `Token${name.replace(/[- ]+/g, '_').toUpperCase()}`
      : toPascalCase(type) + toPascalCase(name)
  const icon = `${type}s/${componentName}`
  if (!fs.existsSync(path.join(ROOT_REACT, 'src/icons', `${icon}.ts`))) {
    throw new Error(`"${filePath}" has no React component: ${icon}`)
  }
  return icon
}

const nameEntries = (metadata: TMetadata): Entry[] => {
  const { id, name } = metadata
  const icon = iconPath(metadata)
  return [
    { text: id, key: `id:${id.toLowerCase()}`, icon },
    { text: name, key: `name:${name.toLowerCase()}`, icon },
  ]
}

const symbolEntry = (token: ITokenMetadata): Entry => {
  const key = token.symbol.toLowerCase()
  return { text: key, key, icon: iconPath(token) }
}

const addressEntries = (token: ITokenMetadata): Entry[] =>
  Object.entries(token.addresses).map(([network, address]) => {
    const key = `${network}:${address}`
    return { text: key, key, icon: iconPath(token) }
  })

const networkEntries = (network: INetworkMetadata): Entry[] => {
  const { shortName, chainId, caip2id } = network
  const icon = iconPath(network)
  const entries = nameEntries(network)
  if (shortName) {
    const key = `short:${shortName.toLowerCase()}`
    entries.push({ text: shortName, key, icon })
  }
  if (chainId) {
    const key = `chain:${JSON.stringify(chainId)}`
    entries.push({ text: key, key, icon })
  }
  if (caip2id) {
    const key = `caip2:${caip2id}`.toLowerCase()
    entries.push({ text: key, key, icon })
  }
  return entries
}

interface Table {
  parts: Entry[][]
  /** The entry of each icon that holds its `import()`. */
  iconEntries: Map<string, Entry>
}

const createTable = (all: Entry[]): Table => {
  // The first entry wins, so a later one with the same key is never found.
  const keys = new Set<string>()
  const entries = all.filter(
    ({ key }) => !keys.has(key) && Boolean(keys.add(key)),
  )
  const parts: Entry[][] = Array.from(
    { length: Math.ceil(entries.length / ENTRIES_PER_PART) },
    () => [],
  )
  for (const entry of entries) {
    parts[partIndex(entry.text, parts.length)]!.push(entry)
  }
  const iconEntries = new Map<string, Entry>()
  for (const entry of entries) {
    if (!iconEntries.has(entry.icon)) iconEntries.set(entry.icon, entry)
  }
  return { parts, iconEntries }
}

/** The part and the index of the entry that `entry` links to, if it doesn't hold the `import()`. */
const findLink = (entry: Entry, { parts, iconEntries }: Table) => {
  const target = iconEntries.get(entry.icon)
  if (!target || target === entry) return
  const part = partIndex(target.text, parts.length)
  return [part, parts[part]!.indexOf(target)]
}

const writeTable = (name: string, table: Table, iconTable = table) => {
  const { parts } = table
  const dir = path.join(LOOKUP_TABLES_OUT_DIR, name)
  fs.mkdirSync(dir, { recursive: true })
  parts.forEach((part, i) => {
    const lines = part.map((entry) => {
      const value =
        findLink(entry, iconTable)?.join(', ') ??
        `() => import('../../../icons/${entry.icon}.js')`
      return `  [${JSON.stringify(entry.key)}, ${value}],`
    })
    fs.writeFileSync(
      path.join(dir, `${i}.ts`),
      `import type { LookupPart } from '../../lookup.js'

const part: LookupPart = [
${lines.join('\n')}
]

export default part
`,
    )
  })
  fs.writeFileSync(
    path.join(dir, 'index.ts'),
    `import type { LookupTable } from '../../lookup.js'

const table: LookupTable = [
${parts.map((_, i) => `  () => import('./${i}.js'),`).join('\n')}
]

export default table
`,
  )
  console.log(
    `✓ Generated: ${name} lookup table, ${parts.flat().length} entries in ${parts.length} parts`,
  )
}

export const generateLookupTables = () => {
  const tokens = readMetadata<ITokenMetadata>(TOKENS_METADATA_PATH)
  const networks = readMetadata<INetworkMetadata>(NETWORKS_METADATA_PATH)
  const wallets = readMetadata(WALLETS_METADATA_PATH)
  const exchanges = readMetadata(EXCHANGES_METADATA_PATH)

  fs.rmSync(LOOKUP_TABLES_OUT_DIR, { recursive: true, force: true })
  const symbolTable = createTable(tokens.map(symbolEntry))
  writeTable('tokens', symbolTable)
  writeTable(
    'addresses',
    createTable(tokens.flatMap(addressEntries)),
    symbolTable,
  )
  writeTable('networks', createTable(networks.flatMap(networkEntries)))
  writeTable('wallets', createTable(wallets.flatMap(nameEntries)))
  writeTable('exchanges', createTable(exchanges.flatMap(nameEntries)))
}
