import fs from 'fs'
import path from 'path'
import type {
  INetworkMetadata,
  ITokenMetadata,
  TMetadata,
} from '@web3icons/common'
import {
  normalizeAddress,
  partIndex,
} from '../../../packages/react/src/dynamic/lookup'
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
/** The entries for token ids and names are short, because none has an `import()`. */
const NAMES_PER_PART = 250

/**
 * The network names in `tokens.json` that differ from the id of the same chain
 * in `networks.json`. They are CoinGecko platform ids, so the chain comes from
 * https://api.coingecko.com/api/v3/asset_platforms. A name that isn't listed
 * and isn't an id has no network here, or none that is certainly the same.
 */
const NETWORK_IDS: Record<string, string> = {
  elrond: 'multiversx',
  'eos-evm': 'eos',
  'harmony-shard-0': 'harmony',
  kardiachain: 'kardia',
  'klay-token': 'kaia',
  'milkomeda-cardano': 'milkomeda-c1',
  'okex-chain': 'okex',
  'optimistic-ethereum': 'optimism',
  ordinals: 'bitcoin',
  'polygon-pos': 'polygon',
  'step-network': 'step',
  syscoin: 'sys',
  'the-open-network': 'ton',
  tomochain: 'viction',
  xdai: 'gnosis',
  // These are ids in `networks.json` too, but of another chain.
  terra: 'terra-classic',
  'terra-2': 'terra',
  'xdc-network': 'xdc',
}

interface Entry {
  /** What a user passes to find the icon. It decides the part. */
  text: string
  key: string
  icon: string
  /** The names and chain IDs that go with the key, if it is an address. */
  networks?: string[]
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

const tokenNameEntries = (token: ITokenMetadata): Entry[] => {
  const icon = iconPath(token)
  return [`id:${token.id}`, `name:${token.name}`].map((text) => {
    const key = text.toLowerCase()
    return { text: key, key, icon }
  })
}

/** Our ids and the chain ID of the network that `tokens.json` calls `name`. */
const otherNetworkNames = (name: string, networks: INetworkMetadata[]) => {
  const id = NETWORK_IDS[name] ?? name
  const network = networks.find((network) => network.id === id)
  if (!network) {
    if (name in NETWORK_IDS) throw new Error(`"${id}" is not a network`)
    return []
  }
  const { chainId } = network
  if (!chainId) return [id]
  // Two networks can have the same chain ID, such as `eos` and `vaulta`.
  const sameChain = networks.filter((network) => network.chainId === chainId)
  return [...sameChain.map((network) => network.id), `${chainId}`]
}

const addressEntries = (
  tokens: ITokenMetadata[],
  networks: INetworkMetadata[],
): Entry[] => {
  const entries = new Map<string, Entry>()
  const taken = new Set<string>()
  const add = (icon: string, address: string, network: string) => {
    const key = normalizeAddress(address)
    // The first token wins if two have the same address.
    if (taken.has(`${network}:${key}`)) return
    taken.add(`${network}:${key}`)
    const entry = entries.get(`${icon}:${key}`)
    if (entry) entry.networks!.push(network)
    else
      entries.set(`${icon}:${key}`, {
        text: key,
        key,
        icon,
        networks: [network],
      })
  }
  const addresses = tokens.flatMap((token) =>
    Object.entries(token.addresses).map(([network, address]) => ({
      icon: iconPath(token),
      address: address!,
      network,
    })),
  )
  // The names in the token data go first, so they win over the added ones.
  for (const { icon, address, network } of addresses) {
    add(icon, address, network)
  }
  for (const { icon, address, network } of addresses) {
    for (const name of otherNetworkNames(network, networks)) {
      add(icon, address, name)
    }
  }
  return [...entries.values()]
}

const networkEntries = (network: INetworkMetadata): Entry[] => {
  const { shortName, chainId, caip2id } = network
  const icon = iconPath(network)
  const entries = nameEntries(network)
  if (shortName) {
    const key = `short:${shortName.toLowerCase()}`
    entries.push({ text: shortName, key, icon })
  }
  if (chainId) {
    const key = `chain:${chainId}`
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

const createTable = (
  all: Entry[],
  entriesPerPart = ENTRIES_PER_PART,
): Table => {
  // The first entry wins, so a later one with the same key is never found.
  const keys = new Set<string>()
  const entries = all.filter(({ key, networks }) => {
    const id = `${key} ${networks}`
    return !keys.has(id) && Boolean(keys.add(id))
  })
  const parts: Entry[][] = Array.from(
    { length: Math.ceil(entries.length / entriesPerPart) },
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
      const networks = entry.networks
        ? `, ${JSON.stringify(entry.networks)}`
        : ''
      return `  [${JSON.stringify(entry.key)}, ${value}${networks}],`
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
    createTable(addressEntries(tokens, networks)),
    symbolTable,
  )
  writeTable(
    'token-names',
    createTable(tokens.flatMap(tokenNameEntries), NAMES_PER_PART),
    symbolTable,
  )
  writeTable('networks', createTable(networks.flatMap(networkEntries)))
  writeTable('wallets', createTable(wallets.flatMap(nameEntries)))
  writeTable('exchanges', createTable(exchanges.flatMap(nameEntries)))
}
