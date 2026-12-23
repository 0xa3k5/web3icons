import type { TIconVariants } from '@web3icons/common'
import type { IconComponent } from '../types.js'

export interface IconModule {
  default: IconComponent
  __iconNode: TIconVariants
}

type IconEntry = [key: string, load: () => Promise<IconModule>]
/** Points to the `IconEntry` at `index` in a part of the query's `iconTable`. */
type LinkEntry = [
  key: string,
  part: number,
  index: number,
  /** The names and chain IDs that go with the key, if it is an address. */
  networks?: string[],
]

/**
 * The generated lookup tables are split into parts, so finding one icon loads
 * a few KB instead of the whole table. Only one key per icon has the `import()`
 * and the others link to it, because `next dev` slows down with every `import()`.
 */
export type LookupPart = (IconEntry | LinkEntry)[]
export type LookupTable = (() => Promise<{ default: LookupPart }>)[]

export interface IconQuery {
  /** What the keys identify. Keys are only unique within one kind. */
  kind: string
  table: LookupTable
  /** The table that the links in `table` point to. */
  iconTable: LookupTable
  /** Decides which part of the table to load. */
  text: string
  /** The first entry of the part with one of these keys wins. */
  keys: string[]
  /** The name or chain ID of the network, if the keys are addresses. */
  network?: string
}

export const toSlug = (text: string) => text.toLowerCase().replaceAll(' ', '-')

/** Hex addresses mean the same in any letter case. Others, such as Solana's, don't. */
export const normalizeAddress = (address: string) =>
  /^0x/i.test(address) ? address.toLowerCase() : address

/** Works on the slug, because `Arbitrum One` can match a name or the id `arbitrum-one`. */
export const partIndex = (text: string, partCount: number) => {
  let hash = 0
  for (const char of toSlug(text)) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  return hash % partCount
}

export const findByKey = (
  kind: string,
  table: LookupTable,
  key: string,
  iconTable = table,
): IconQuery => ({ kind, table, iconTable, text: key, keys: [key] })

/** Finds an icon whose id or name is `name`. */
export const findByName = (
  kind: string,
  table: LookupTable,
  name: string,
): IconQuery => {
  const text = name.toLowerCase()
  const keys = [`id:${toSlug(text)}`, `name:${text}`]
  return { kind, table, iconTable: table, text, keys }
}

/** Holds `null` for an icon that doesn't exist or failed to load. */
const loadedIcons = new Map<string, IconModule | null>()

export const queryId = ({ kind, keys }: IconQuery) => `${kind} ${keys}`

export const getLoadedIcon = (query: IconQuery) =>
  loadedIcons.get(queryId(query))

export const loadIcon = async (query: IconQuery) => {
  const { table, iconTable, text, keys, network } = query
  const id = queryId(query)
  if (loadedIcons.has(id)) return
  try {
    const part = await table[partIndex(text, table.length)]!()
    let entry = part.default.find(
      ([key, , , networks]) =>
        keys.includes(key) && (!networks || networks.includes(network!)),
    )
    if (entry && entry.length !== 2) {
      const [, iconPart, index] = entry
      entry = (await iconTable[iconPart]!()).default[index] as IconEntry
    }
    loadedIcons.set(id, entry ? await entry[1]() : null)
  } catch (error) {
    console.warn(`Failed to load icon: ${id}`, error)
    loadedIcons.set(id, null)
  }
}
