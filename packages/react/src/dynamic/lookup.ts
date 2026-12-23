import type { TType } from '@web3icons/common'
import type { IconComponent } from '../types.js'

/**
 * The generated lookup tables are split into parts, so finding one icon loads
 * a few KB instead of the whole table.
 */
export type LookupPart = [
  key: string,
  load: () => Promise<{ default: IconComponent }>,
][]
export type LookupTable = (() => Promise<{ default: LookupPart }>)[]

export interface IconQuery {
  type: TType
  table: LookupTable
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
  type: TType,
  table: LookupTable,
  key: string,
): IconQuery => ({ type, table, text: key, keys: [key] })

/** Finds an icon whose id or name is `name`. */
export const findByName = (
  type: TType,
  table: LookupTable,
  name: string,
): IconQuery => {
  const text = name.toLowerCase()
  const keys = [`id:${toSlug(text)}`, `name:${text}`]
  return { type, table, text, keys }
}

/** Holds `null` for an icon that failed to load. */
const loadedIcons = new Map<string, IconComponent | null>()

export const queryId = ({ type, keys }: IconQuery) => `${type} ${keys}`

export const getLoadedIcon = (query: IconQuery) =>
  loadedIcons.get(queryId(query))

export const loadIcon = async (query: IconQuery) => {
  const { table, text, keys } = query
  const id = queryId(query)
  if (loadedIcons.has(id)) return
  try {
    const part = await table[partIndex(text, table.length)]!()
    const entry = part.default.find(([key]) => keys.includes(key))
    if (entry) loadedIcons.set(id, (await entry[1]()).default)
  } catch (error) {
    console.warn(`Failed to load icon: ${id}`, error)
    loadedIcons.set(id, null)
  }
}
