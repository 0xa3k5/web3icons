import { build } from 'esbuild'
import * as path from 'node:path'
import { type BrowserName, spread } from './browser.ts'
import type {
  compareAll,
  RenderFailure,
  RenderJob,
} from './browser/render-page.ts'
import { loadComponents, loadSvgs } from './icons.ts'
import { compareInline } from './inline.ts'
import type { Install } from './packages.ts'
import { type Result, saveReport } from './report.ts'

declare global {
  interface Window {
    compareAll: typeof compareAll
  }
}

const SVG_SIZES = [24, 48, 256, 1024]
const REACT_SIZES = [24, 256]

export interface RenderOptions {
  browsers?: BrowserName[]
  /** Paths such as `tokens/branded/BTC`, or export names such as `TokenBTC`. */
  icons?: string[]
  /** Only icons whose markup differs from the reference. */
  changed?: boolean
}

const compareImages = async (
  browser: BrowserName,
  jobs: RenderJob[],
): Promise<RenderFailure[]> => {
  const script = await build({
    entryPoints: [path.join(import.meta.dirname, 'browser/render-page.ts')],
    bundle: true,
    write: false,
  })
  const html = `<script>${script.outputFiles[0]!.text}</script>`
  return spread(browser, { '/index.html': html }, jobs, 40, (page, chunk) =>
    page.evaluate((jobs) => window.compareAll(jobs), chunk),
  )
}

export const compareRenders = async (
  browser: BrowserName,
  jobs: RenderJob[],
) => [
  ...(await compareImages(browser, jobs)),
  ...(await compareInline(browser, jobs)),
]

const pair = (
  reference: Map<string, string>,
  candidate: Map<string, string>,
  job: Pick<RenderJob, 'type' | 'sizes'>,
) => {
  const names = [...new Set([...reference.keys(), ...candidate.keys()])]
  return names.map((name) => ({
    name,
    reference: reference.get(name) ?? '',
    candidate: candidate.get(name) ?? '',
    ...job,
  }))
}

export const render = async (
  reference: Install,
  candidate: Install,
  { browsers = ['chromium'], icons, changed }: RenderOptions = {},
): Promise<Result> => {
  let jobs = [
    ...pair(await loadSvgs(reference), await loadSvgs(candidate), {
      type: 'image/svg+xml',
      sizes: SVG_SIZES,
    }),
    ...pair(await loadComponents(reference), await loadComponents(candidate), {
      type: 'text/html',
      sizes: REACT_SIZES,
    }),
  ]
  if (changed) jobs = jobs.filter((job) => job.reference !== job.candidate)
  if (icons) {
    const names = ({ name }: { name: string }) => {
      const [icon] = name.split(' ') as [string]
      return [icon, icon.split(/[./]/).pop()!]
    }
    const known = new Set(jobs.flatMap(names))
    const unknown = icons.filter((icon) => !known.has(icon))
    if (unknown.length) throw new Error(`No such icon: ${unknown.join(', ')}`)
    jobs = jobs.filter((job) => names(job).some((name) => icons.includes(name)))
  }

  const missing = jobs.filter((job) => !job.reference || !job.candidate)
  const present = jobs.filter((job) => job.reference && job.candidate)
  const failures: (RenderFailure & { browser: string })[] = missing.map(
    ({ name, candidate }) => ({
      name,
      browser: 'any',
      problem: candidate ? 'not in the reference' : 'missing',
    }),
  )

  // Most icons can be imported in several ways. The same pair of markup is
  // rendered once, and a failure counts for every name it has.
  const pairs = new Map<string, { job: RenderJob; names: string[] }>()
  for (const job of present) {
    const key = [job.type, job.reference, job.candidate].join('\0')
    if (!pairs.has(key)) pairs.set(key, { job, names: [] })
    pairs.get(key)!.names.push(job.name)
  }
  const unique = [...pairs.values()]
  const namesByJob = new Map(unique.map(({ job, names }) => [job.name, names]))
  for (const browser of browsers) {
    const found = await compareRenders(
      browser,
      unique.map(({ job }) => job),
    )
    failures.push(
      ...found.flatMap((failure) =>
        namesByJob
          .get(failure.name)!
          .map((name) => ({ ...failure, name, browser })),
      ),
    )
  }
  saveReport('render', failures)

  const renders = unique.reduce((sum, { job }) => sum + job.sizes.length, 0)
  return {
    failures: failures.map(({ name, size, browser, problem }) => {
      const at = size ? ` at ${size} px` : ''
      return `${name}${at} in ${browser}: ${problem}`
    }),
    summary: `${present.length} ways to import an icon and variant, ${unique.length} different drawings, ${renders} comparisons in each of: ${browsers.join(', ')}`,
  }
}
