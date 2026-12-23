import * as fs from 'node:fs'
import * as path from 'node:path'
import { type Install, listFiles, packageDir, PACKAGES } from './packages.ts'
import { change, kb, type Result, table } from './report.ts'

const fileType = (file: string) =>
  path.basename(file).match(/(\.d\.ts|\.js)\.map$|\.d\.ts$|\.[^.]+$/)?.[0] ??
  'other'

const measure = (install: Install, name: string) => {
  const dir = packageDir(install, name)
  const types: Record<string, { bytes: number; files: number }> = {}
  for (const file of listFiles(dir)) {
    const type = (types[fileType(file)] ??= { bytes: 0, files: 0 })
    type.bytes += fs.statSync(path.join(dir, file)).size
    type.files++
  }
  const all = Object.values(types)
  return {
    types,
    tarball: fs.statSync(path.join(install, `${name}.tgz`)).size,
    unpacked: all.reduce((sum, { bytes }) => sum + bytes, 0),
    files: all.reduce((sum, { files }) => sum + files, 0),
  }
}

export const size = async (
  reference: Install,
  candidate: Install,
): Promise<Result> => {
  const rows: string[][] = []
  for (const name of PACKAGES) {
    const before = measure(reference, name)
    const after = measure(candidate, name)
    const row = (label: string, a: number, b: number, format = kb) =>
      rows.push([`${name} ${label}`, format(a), format(b), change(a, b)])

    row('tarball', before.tarball, after.tarball)
    row('unpacked', before.unpacked, after.unpacked)
    row('files', before.files, after.files, String)
    const types = new Set([
      ...Object.keys(before.types),
      ...Object.keys(after.types),
    ])
    for (const type of types) {
      row(
        `\`${type}\``,
        before.types[type]?.bytes ?? 0,
        after.types[type]?.bytes ?? 0,
      )
    }
  }
  return {
    failures: [],
    summary: table(['Package', 'Reference', 'Candidate', 'Change'], rows),
  }
}
