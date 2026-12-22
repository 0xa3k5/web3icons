import { load } from 'cheerio'
import { loadComponents, loadSvgs } from './icons.ts'
import type { Install } from './packages.ts'
import { type Result, saveReport } from './report.ts'

/** Per id, the element it names in each icon that has it. */
const collect = (icons: [string, string][]) => {
  const ids = new Map<string, Map<string, string>>()
  for (const [icon, markup] of icons) {
    if (!/\sid\s*=/.test(markup)) continue
    const $ = load(markup, { xml: true })
    $('[id]').each((_, element) => {
      const id = $(element).attr('id')!
      if (!ids.has(id)) ids.set(id, new Map())
      ids.get(id)!.set(icon, $.xml(element))
    })
  }
  return ids
}

/**
 * Counts shared ids per pair of icons, so renaming every id is fine as long as
 * no pair shares more than before.
 */
const countPairs = (ids: Map<string, Map<string, string>>) => {
  const pairs = new Map<string, { shared: number; conflicting: number }>()
  for (const icons of ids.values()) {
    const entries = [...icons]
    entries.forEach(([a, elementA], i) => {
      for (const [b, elementB] of entries.slice(i + 1)) {
        const key = [a, b].sort().join(' and ')
        const pair = pairs.get(key) ?? { shared: 0, conflicting: 0 }
        pair.shared++
        if (elementA !== elementB) pair.conflicting++
        pairs.set(key, pair)
      }
    })
  }
  return pairs
}

const sharedIds = (ids: Map<string, Map<string, string>>) =>
  [...ids]
    .filter(([, icons]) => icons.size > 1)
    .map(([id, icons]) => ({
      id,
      icons: [...icons.keys()],
      conflicting: new Set(icons.values()).size > 1,
    }))

export const ids = async (
  reference: Install,
  candidate: Install,
): Promise<Result> => {
  const failures: string[] = []
  const summary: string[] = []
  const report: Record<string, unknown> = {}

  // Only one name per icon: the file in `core` and the export of the package
  // root in `react`. The default is one of the named variants again.
  for (const [name, loadIcons, isMainName] of [
    ['core', loadSvgs, /^\w+\//],
    ['react', loadComponents, /^\w+ (?!default)/],
  ] as const) {
    const collectIds = async (install: Install) =>
      collect(
        [...(await loadIcons(install))].filter(([n]) => isMainName.test(n)),
      )

    const before = await collectIds(reference)
    const after = await collectIds(candidate)
    const pairsBefore = countPairs(before)
    for (const [key, { shared, conflicting }] of countPairs(after)) {
      const old = pairsBefore.get(key) ?? { shared: 0, conflicting: 0 }
      if (shared > old.shared) {
        failures.push(`${key} share ${shared} ids, ${old.shared} before`)
      } else if (conflicting > old.conflicting) {
        failures.push(
          `${key} have ${conflicting} ids with different content, ${old.conflicting} before`,
        )
      }
    }

    const lists = { reference: sharedIds(before), candidate: sharedIds(after) }
    report[name] = lists
    for (const [side, list] of Object.entries(lists)) {
      const conflicting = list.filter((entry) => entry.conflicting).length
      summary.push(
        `${name} ${side}: ${list.length} ids shared by several icons or variants, ${conflicting} of them with different content`,
      )
    }
  }
  saveReport('ids', report)
  return { failures, summary: summary.join('\n') }
}
