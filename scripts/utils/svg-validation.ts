import * as fs from 'fs'
import * as path from 'path'
import { optimize } from 'svgo'
import { getTypeAndVariantFromFile } from './get-type-and-variant-from-file'
import { isKebabCase, isUppercase } from './naming-conventions'
import { ROOT_PROJECT } from '../constants'

export const validateSvg = (filePath: string): boolean => {
  const svgContent = fs.readFileSync(`${ROOT_PROJECT}/${filePath}`, 'utf8')
  const fileName = path.basename(filePath, '.svg')
  const { type, variant } = getTypeAndVariantFromFile(filePath)

  try {
    optimize(svgContent, { plugins: [] })
  } catch (error) {
    console.error(`❌ ${fileName}/${variant}: Invalid SVG. ${error}`)
    return false
  }

  // Only the root counts: the background of an icon is a 24x24 `rect` too.
  const root = svgContent.match(/<svg[^>]*>/)?.[0] ?? ''
  const width = root.match(/\swidth="([^"]*)"/)?.[1]
  const height = root.match(/\sheight="([^"]*)"/)?.[1]
  if (width !== '24' || height !== '24') {
    console.error(
      `❌ ${fileName}/${variant}: Invalid dimensions. Expected 24x24, got ${width} x ${height}`,
    )
    return false
  }

  const isValidFileName = /^[a-zA-Z0-9-]+$/g.test(fileName)
  if (!isValidFileName) {
    console.error(
      `❌ ${fileName}/${variant}: Invalid file name. File name should only include letters, numbers, and dashes.`,
    )
    return false
  }

  const namingConvention = type === 'token' ? isUppercase : isKebabCase
  if (!namingConvention(fileName)) {
    console.error(
      `❌ ${fileName}/${variant}: Invalid file name for ${type}. Expected ${type === 'token' ? 'uppercase' : 'kebab-case'}.`,
    )
    return false
  }
  return true
}
