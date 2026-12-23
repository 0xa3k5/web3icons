import type { IconComponent } from '../types.js'

type IconEntry = [key: string, load: () => Promise<{ default: IconComponent }>]
/** Points to the `IconEntry` at `index` in a part of the query's `iconTable`. */
type LinkEntry = [key: string, part: number, index: number]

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
}

export const toSlug = (text: string) => text.toLowerCase().replaceAll(' ', '-')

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

/** Holds `null` for an icon that failed to load. */
const loadedIcons = new Map<string, IconComponent | null>()

export const queryId = ({ kind, keys }: IconQuery) => `${kind} ${keys}`

export const getLoadedIcon = (query: IconQuery) =>
  loadedIcons.get(queryId(query))

export const loadIcon = async (query: IconQuery) => {
  const { table, iconTable, text, keys } = query
  const id = queryId(query)
  if (loadedIcons.has(id)) return
  try {
    const part = await table[partIndex(text, table.length)]!()
    let entry = part.default.find(([key]) => keys.includes(key))
    if (entry?.length === 3) {
      const [, iconPart, index] = entry
      entry = (await iconTable[iconPart]!()).default[index] as IconEntry
    }
    if (entry) loadedIcons.set(id, (await entry[1]()).default)
  } catch (error) {
    console.warn(`Failed to load icon: ${id}`, error)
    loadedIcons.set(id, null)
  }
}
