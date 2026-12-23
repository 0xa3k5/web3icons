import { execFile, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import * as fs from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import * as path from 'node:path'
import { promisify } from 'node:util'

export const PACKAGES = ['common', 'core', 'react'] as const
export const WORK_DIR = path.join(import.meta.dirname, '.build-cache')

const REPO = path.resolve(import.meta.dirname, '../..')
const TARBALLS = path.join(homedir(), '.cache/web3icons-verify')

/** A folder whose `node_modules/@web3icons` holds the three packages as npm would install them. */
export type Install = string

export const packageDir = (install: Install, name: string) =>
  path.join(install, 'node_modules/@web3icons', name)

export const listFiles = (dir: string, suffix = '') =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(suffix))
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
    .sort()

const run = (command: string, args: string[], cwd: string) =>
  promisify(execFile)(command, args, { cwd, maxBuffer: 2 ** 30 })

const git = (...args: string[]) =>
  execFileSync('git', args, {
    cwd: REPO,
    encoding: 'utf8',
    maxBuffer: 2 ** 30,
  })

const workingTreeFiles = () => {
  const listed = git(
    ...['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
    ...['--', '.', ':!scripts/verify'],
  )
  return [...new Set(listed.split('\0'))]
    .filter((file) => file && fs.existsSync(path.join(REPO, file)))
    .sort()
}

const hashWorkingTree = (files: string[]) => {
  const hash = createHash('sha1')
  for (const file of files) {
    hash.update(`${file}\0`).update(fs.readFileSync(path.join(REPO, file)))
  }
  return hash.digest('hex')
}

/**
 * Builds in a temporary copy. A build in the checkout would rewrite tracked
 * files, and the SVG and turbo caches there miss changes to the build scripts.
 */
const buildTarballs = async (
  key: string,
  exportSource: (dir: string) => void,
) => {
  const target = path.join(TARBALLS, key)
  if (fs.existsSync(target)) return target

  console.log(`Building ${key}, one to two minutes...`)
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'web3icons-verify-'))
  try {
    exportSource(dir)
    await run('bun', ['install', '--frozen-lockfile'], dir)
    await run('bun', ['run', 'build:packages'], dir)

    const packed = path.join(dir, 'packed')
    fs.mkdirSync(packed)
    for (const name of PACKAGES) {
      await run(
        'npm',
        ['pack', '--ignore-scripts', '--pack-destination', packed],
        path.join(dir, 'packages', name),
      )
      const file = fs
        .readdirSync(packed)
        .find((f) => f.startsWith(`web3icons-${name}-`))!
      fs.renameSync(path.join(packed, file), path.join(packed, `${name}.tgz`))
    }
    fs.mkdirSync(TARBALLS, { recursive: true })
    // Another run may have finished the same build in the meantime.
    if (!fs.existsSync(target)) {
      const partial = `${target}-${process.pid}`
      fs.cpSync(packed, partial, { recursive: true })
      fs.renameSync(partial, target)
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  return target
}

const tarballsOfRef = (ref: string) => {
  const sha = git('rev-parse', `${ref}^{commit}`).trim()
  return buildTarballs(`commit-${sha}`, (dir) => {
    const archive = path.join(dir, 'source.tar')
    git('archive', '-o', archive, sha)
    execFileSync('tar', ['-xf', archive, '-C', dir])
    fs.rmSync(archive)
  })
}

const tarballsOfWorkingTree = () => {
  const files = workingTreeFiles()
  return buildTarballs(`tree-${hashWorkingTree(files)}`, (dir) => {
    for (const file of files) {
      fs.cpSync(path.join(REPO, file), path.join(dir, file))
    }
  })
}

/**
 * Unpacks inside `scripts/verify`, so both sides find the same `react` in
 * `scripts/verify/node_modules`.
 */
const install = (side: string, tarballs: string): Install => {
  const dir = path.join(WORK_DIR, side)
  const marker = path.join(dir, 'tarballs.txt')
  if (fs.existsSync(marker) && fs.readFileSync(marker, 'utf8') === tarballs) {
    return dir
  }
  fs.rmSync(dir, { recursive: true, force: true })
  for (const name of PACKAGES) {
    const target = packageDir(dir, name)
    fs.mkdirSync(target, { recursive: true })
    const tarball = path.join(tarballs, `${name}.tgz`)
    execFileSync('tar', ['-xzf', tarball, '--strip-components=1', '-C', target])
    fs.cpSync(tarball, path.join(dir, `${name}.tgz`))
  }
  fs.writeFileSync(marker, tarballs)
  return dir
}

export const prepareReference = async (ref = 'origin/main') =>
  install('reference', await tarballsOfRef(ref))

export const prepareCandidate = async (ref?: string) =>
  install(
    'candidate',
    await (ref ? tarballsOfRef(ref) : tarballsOfWorkingTree()),
  )
