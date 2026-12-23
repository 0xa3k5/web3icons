import fs from 'fs'
import path from 'path'
import { ROOT_PROJECT, SVG_SRC_DIR } from '../constants'
import { validateSvg } from '../utils'

const getAllSvgFiles = () =>
  fs
    .readdirSync(SVG_SRC_DIR, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.svg'))
    .map((file) => path.relative(ROOT_PROJECT, path.join(SVG_SRC_DIR, file)))

const files = process.argv[2]?.split(',') ?? getAllSvgFiles()
const invalidFiles = files.filter((file) => !validateSvg(file))

if (invalidFiles.length > 0) {
  console.error(
    `\n❌ ${invalidFiles.length} of ${files.length} SVGs are invalid`,
  )
  process.exit(1)
}
console.log(`✅ All ${files.length} SVGs are valid`)
