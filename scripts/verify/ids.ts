import { load } from 'cheerio'
import { loadComponents, loadSvgs } from './icons.ts'
import type { Install } from './packages.ts'
import { type Result, saveReport } from './report.ts'

/** Per id, the markup of each icon that has it. */
const collect = (icons: [string, string][]) => {
  const ids = new Map<string, Map<string, string>>()
  for (const [icon, markup] of icons) {
    if (!/\sid\s*=/.test(markup)) continue
    const $ = load(markup, { xml: true })
    $('[id]').each((_, element) => {
      const id = $(element).attr('id')!
      if (!ids.has(id)) ids.set(id, new Map())
      ids.get(id)!.set(icon, markup)
    })
  }
  return ids
}

/** How many ids each pair of icons has in common. */
const countPairs = (byId: Map<string, Map<string, string>>) => {
  const pairs = new Map<string, number>()
  for (const icons of byId.values()) {
    const names = [...icons.keys()].sort()
    names.forEach((a, i) => {
      for (const b of names.slice(i + 1)) {
        const pair = `${a} and ${b}`
        pairs.set(pair, (pairs.get(pair) ?? 0) + 1)
      }
    })
  }
  return pairs
}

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
        [...(await loadIcons(install))].filter(([icon]) =>
          isMainName.test(icon),
        ),
      )
    const byId = await collectIds(candidate)
    const shared = [...byId]
      .filter(([, icons]) => icons.size > 1)
      .map(([id, icons]) => ({
        id,
        icons: [...icons.keys()],
        conflicting: new Set(icons.values()).size > 1,
      }))
    const conflicts = shared.filter((entry) => entry.conflicting)
    failures.push(
      ...conflicts.map(
        ({ id, icons }) =>
          `${name}: ${id} is shared by different drawings: ${icons.join(', ')}`,
      ),
    )
    // Even identical drawings are not safe: if the first one is hidden, some
    // browsers draw the second one without its gradient. Icons that come from
    // one SVG file share ids on `main` already and may keep doing so.
    const pairsBefore = countPairs(await collectIds(reference))
    for (const [pair, count] of countPairs(byId)) {
      const before = pairsBefore.get(pair) ?? 0
      if (count > before) {
        failures.push(`${name}: ${pair} share ${count} ids, ${before} before`)
      }
    }
    summary.push(
      `${name}: ${byId.size} ids, ${shared.length} shared by several icons or variants, ${conflicts.length} of them by different drawings`,
    )
    report[name] = shared
  }
  saveReport('ids', report)
  return { failures, summary: summary.join('\n') }
}
