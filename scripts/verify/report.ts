import * as fs from 'node:fs'
import * as path from 'node:path'
import { WORK_DIR } from './packages.ts'

export interface Result {
  /** Each entry is one difference. An empty list is a pass. */
  failures: string[]
  summary: string
}

export const table = (header: string[], rows: string[][]) =>
  [header, header.map((_, i) => (i ? '--:' : '---')), ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n')

export const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`

export const change = (before: number, after: number) =>
  before === after
    ? '0%'
    : before === 0
      ? 'new'
      : `${(((after - before) / before) * 100).toFixed(1)}%`

export const saveReport = (name: string, report: unknown) => {
  const dir = path.join(WORK_DIR, 'reports')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(
    path.join(dir, `${name}.json`),
    JSON.stringify(report, null, 2),
  )
}
