import * as fs from 'node:fs'
import * as path from 'node:path'
import { type Install, listFiles, packageDir, PACKAGES } from './packages.ts'

const importTarget = (target: string | Record<string, string>) =>
  typeof target === 'string' ? target : target.import!

/**
 * Every path a user can import with the file it leads to. The `*` in `exports`
 * is filled in, and an exact key wins over one with a `*`, as it does in Node.
 */
export const entryPoints = (install: Install) => {
  const files = new Map<string, string>()
  for (const name of PACKAGES) {
    const dir = packageDir(install, name)
    const { exports } = JSON.parse(
      fs.readFileSync(path.join(dir, 'package.json'), 'utf8'),
    )
    const keys = Object.keys(exports)
    for (const key of keys.filter((key) => !key.includes('*'))) {
      files.set(
        path.posix.join('@web3icons', name, key),
        path.join(dir, importTarget(exports[key])),
      )
    }
    for (const key of keys.filter((key) => key.includes('*'))) {
      const [before, after] = importTarget(exports[key])
        .replace('./', '')
        .split('*') as [string, string]
      for (const file of listFiles(dir, '.js')) {
        if (!file.startsWith(before) || !file.endsWith(after)) continue
        const match = file.slice(before.length, file.length - after.length)
        const specifier = path.posix.join(
          '@web3icons',
          name,
          key.replace('*', match),
        )
        if (!files.has(specifier)) files.set(specifier, path.join(dir, file))
      }
    }
  }
  return files
}
