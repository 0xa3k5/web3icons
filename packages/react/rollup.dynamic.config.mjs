import { createESMConfig } from '../../scripts/rollup/base-config.mjs'
import preserveDirectives from 'rollup-plugin-preserve-directives'

const external = ['react', 'react-dom', '@web3icons/common']

// The main build already writes the icons.
const isIcon = (id) => /\/icons\/\w+\/\w+\.js$/.test(id)

const preserveDirectivesPlugin = preserveDirectives({
  suppressPreserveModulesWarning: true,
})

const onwarn = (warning, warn) => {
  if (warning.code === 'MODULE_LEVEL_DIRECTIVE') {
    return
  }
  warn(warning)
}

const dynamicEntry = createESMConfig({
  input: 'src/dynamic/index.ts',
  outputDir: 'dist',
  external: (id) => external.includes(id) || isIcon(id),
  generateDeclarations: true,
})

dynamicEntry.plugins.push(preserveDirectivesPlugin)
dynamicEntry.onwarn = onwarn

export default [dynamicEntry]
