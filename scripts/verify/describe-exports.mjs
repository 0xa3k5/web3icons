// Runs in Node from inside an installed copy, so Node resolves the imports as
// it does for a user.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'

const [input, output] = process.argv.slice(2)
const require = createRequire(import.meta.url)

const shape = (value) => {
  if (value?.$$typeof) return `component ${value.displayName}`
  if (Array.isArray(value)) return 'array'
  if (value === null || typeof value !== 'object') return typeof value
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [key, shape(entry)]),
  )
}

const canRequire = (specifier) => {
  try {
    return Boolean(require.resolve(specifier))
  } catch {
    return false
  }
}

const describe = async (specifier) => {
  try {
    const exports = shape(await import(specifier))
    return { exports, require: canRequire(specifier) }
  } catch (error) {
    return { error: String(error) }
  }
}

const entries = {}
for (const specifier of JSON.parse(readFileSync(input, 'utf8'))) {
  entries[specifier] = await describe(specifier)
}

const { default: imports } = await import('@web3icons/react/dynamicIconImports')
const dynamicImports = {}
for (const [key, load] of Object.entries(imports)) {
  dynamicImports[key] = shape((await load()).default)
}

const metadata = {}
for (const specifier of Object.keys(entries)) {
  if (!specifier.startsWith('@web3icons/common')) continue
  metadata[specifier] = { ...(await import(specifier)) }
}
writeFileSync(output, JSON.stringify({ entries, dynamicImports, metadata }))
