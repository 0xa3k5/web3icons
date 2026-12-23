import { execFileSync } from 'node:child_process'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { entryPoints } from './entry-points.ts'
import { type Install, listFiles, packageDir, PACKAGES } from './packages.ts'
import { type Result, saveReport } from './report.ts'
import { checkFixture, compareTypes } from './types.ts'

interface Description {
  entries: Record<
    string,
    { exports?: object; require?: boolean; error?: string }
  >
  dynamicImports: Record<string, string>
  metadata: Record<string, object>
}

const describeExports = (
  install: Install,
  specifiers: string[],
): Description => {
  const input = path.join(install, 'entry-points.json')
  const output = path.join(install, 'exports.json')
  const script = path.join(install, 'describe-exports.mjs')
  fs.writeFileSync(input, JSON.stringify(specifiers))
  fs.cpSync(path.join(import.meta.dirname, 'describe-exports.mjs'), script)
  execFileSync('node', [script, input, output])
  return JSON.parse(fs.readFileSync(output, 'utf8'))
}

/** Lists the paths at which two JSON values differ, key order included. */
const differences = (a: unknown, b: unknown, at: string): string[] => {
  if (JSON.stringify(a) === JSON.stringify(b)) return []
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') {
    return [`${at}: ${JSON.stringify(a)} became ${JSON.stringify(b)}`]
  }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  const found = [...keys].flatMap((key) =>
    differences(
      (a as Record<string, unknown>)[key],
      (b as Record<string, unknown>)[key],
      `${at} › ${key}`,
    ),
  )
  return found.length ? found : [`${at}: the order changed`]
}

const MANIFEST_FIELDS = [
  'type',
  'main',
  'module',
  'types',
  'sideEffects',
  'dependencies',
  'peerDependencies',
]

const manifests = (install: Install) =>
  Object.fromEntries(
    PACKAGES.map((name) => {
      const file = path.join(packageDir(install, name), 'package.json')
      const manifest = JSON.parse(fs.readFileSync(file, 'utf8'))
      return [
        name,
        Object.fromEntries(MANIFEST_FIELDS.map((key) => [key, manifest[key]])),
      ]
    }),
  )

const clientFiles = (install: Install) => {
  const files = new Map<string, boolean>()
  for (const name of PACKAGES) {
    const dir = packageDir(install, name)
    for (const file of listFiles(dir, '.js')) {
      if (file.endsWith('.svg.js')) continue
      const code = fs.readFileSync(path.join(dir, file), 'utf8')
      files.set(
        `${name}/${file}`,
        /^(\s|\/\/.*\n|\/\*[^]*?\*\/)*['"]use client['"]/.test(code),
      )
    }
  }
  return files
}

export const api = async (
  reference: Install,
  candidate: Install,
): Promise<Result> => {
  const specifiers = [...entryPoints(reference).keys()]
  const added = [...entryPoints(candidate).keys()].filter(
    (specifier) => !specifiers.includes(specifier),
  )
  const before = describeExports(reference, specifiers)
  const after = describeExports(candidate, specifiers)

  const clientBefore = clientFiles(reference)
  const directives = [...clientFiles(candidate)]
    .filter(([file, client]) => (clientBefore.get(file) ?? client) !== client)
    .map(
      ([file, client]) => `${file} ${client ? 'gained' : 'lost'} 'use client'`,
    )

  const failures = [
    ...differences(before.entries, after.entries, 'entry points'),
    ...differences(
      before.dynamicImports,
      after.dynamicImports,
      'dynamicIconImports',
    ),
    ...differences(before.metadata, after.metadata, 'metadata'),
    ...differences(manifests(reference), manifests(candidate), 'package.json'),
    ...directives,
    ...compareTypes(reference, candidate, specifiers),
    ...checkFixture(reference).map((error) => `fixture, reference: ${error}`),
    ...checkFixture(candidate).map((error) => `fixture, candidate: ${error}`),
  ]
  saveReport('api', { failures, added })

  const broken = Object.values(before.entries).filter(({ error }) => error)
  return {
    failures,
    summary: [
      `${specifiers.length} entry points, ${broken.length} of which fail to import in the reference`,
      ...added.map((specifier) => `New entry point: ${specifier}`),
    ].join('\n'),
  }
}
