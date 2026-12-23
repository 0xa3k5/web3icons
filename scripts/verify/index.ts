import * as fs from 'node:fs'
import { parseArgs } from 'node:util'
import { api } from './api.ts'
import type { BrowserName } from './browser.ts'
import { bundle } from './bundle.ts'
import { ids } from './ids.ts'
import { lookups } from './lookups.ts'
import { prepareCandidate, prepareReference } from './packages.ts'
import { props } from './props.ts'
import { render } from './render.ts'
import type { Result } from './report.ts'
import { size } from './size.ts'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    reference: { type: 'string', default: 'origin/main' },
    candidate: { type: 'string' },
    browsers: { type: 'string', default: 'chromium' },
    icons: { type: 'string' },
    changed: { type: 'boolean' },
  },
})

/** A comma-separated list, or a file with one icon per line. */
const iconList = (value: string) =>
  (fs.existsSync(value)
    ? fs.readFileSync(value, 'utf8').split('\n')
    : value.split(',')
  )
    .map((icon) => icon.trim())
    .filter(Boolean)

const [reference, candidate] = await Promise.all([
  prepareReference(values.reference),
  prepareCandidate(values.candidate),
])

const checks: Record<string, () => Promise<Result>> = {
  size: () => size(reference, candidate),
  api: () => api(reference, candidate),
  ids: () => ids(reference, candidate),
  props: () => props(reference, candidate),
  lookups: () => lookups(reference, candidate),
  bundle: () => bundle(reference, candidate),
  render: () =>
    render(reference, candidate, {
      browsers: values.browsers.split(',') as BrowserName[],
      icons: values.icons ? iconList(values.icons) : undefined,
      changed: values.changed,
    }),
}

const names = positionals.length ? positionals : Object.keys(checks)
const unknown = names.filter((name) => !(name in checks))
if (unknown.length) {
  throw new Error(
    `Unknown check: ${unknown.join(', ')}. Use ${Object.keys(checks).join(', ')}.`,
  )
}

const MAX_SHOWN = 20
let failed = false
for (const name of names) {
  const start = performance.now()
  const { failures, summary } = await checks[name]!()
  const seconds = ((performance.now() - start) / 1000).toFixed(0)
  console.log(`\n## ${name}, ${seconds} s\n\n${summary}\n`)
  if (name === 'size' || name === 'bundle') continue

  failures.slice(0, MAX_SHOWN).forEach((failure) => console.log(`- ${failure}`))
  if (failures.length > MAX_SHOWN) {
    console.log(`- and ${failures.length - MAX_SHOWN} more`)
  }
  console.log(failures.length ? `FAIL: ${failures.length}` : 'PASS')
  failed ||= failures.length > 0
}
process.exit(failed ? 1 : 0)
