import * as fs from 'node:fs'
import * as path from 'node:path'
import { injectCurrentColor, optimizeIcon } from '../utils/svg-optimization.ts'
import {
  hashSvg,
  loadReducedSvgs,
  REDUCED_SVGS_PATH,
  reduceSvg,
} from '../utils/svg-reduction.ts'
import type { BrowserName } from './browser.ts'
import type { RenderJob } from './browser/render-page.ts'
import { listFiles } from './packages.ts'
import { compareRenders } from './render.ts'

const RAW_SVGS = path.resolve(import.meta.dirname, '../../raw-svgs')
const BROWSERS: BrowserName[] = ['chromium', 'firefox', 'webkit']
const SIZES = [16, 20, 24, 25, 32, 40, 48, 64, 128, 256, 512, 1024]

const reduced = loadReducedSvgs()
const files = listFiles(RAW_SVGS, '.svg')
const hashes = new Map<string, string>()
let jobs = files.flatMap((file): RenderJob[] => {
  const name = file.replace(/\.svg$/, '')
  const raw = fs.readFileSync(path.join(RAW_SVGS, file), 'utf8')
  const hash = hashSvg(raw)
  if (reduced[name] === hash) return []
  hashes.set(name, hash)
  const reference = optimizeIcon(name, raw)
  const candidate = reduceSvg(reference)
  const job = { name, type: 'image/svg+xml', sizes: SIZES } as const
  return [
    { ...job, reference, candidate },
    // The React components draw these in one color.
    ...(name.includes('/mono/')
      ? [
          {
            ...job,
            reference: injectCurrentColor(reference),
            candidate: injectCurrentColor(candidate),
          },
        ]
      : []),
  ]
})
console.log(`Comparing ${hashes.size} of ${files.length} icons`)

for (const browser of BROWSERS) {
  const failures = await compareRenders(browser, jobs)
  const failed = new Set(failures.map(({ name }) => name))
  jobs = jobs.filter(({ name }) => !failed.has(name))
  failed.forEach((name) => console.log(`${name} differs in ${browser}`))
}
for (const { name } of jobs) reduced[name] = hashes.get(name)!

const lines = Object.keys(reduced)
  .filter((name) => files.includes(`${name}.svg`))
  .sort()
  .map((name) => `  "${name}": "${reduced[name]}"`)
fs.writeFileSync(REDUCED_SVGS_PATH, `{\n${lines.join(',\n')}\n}\n`)
