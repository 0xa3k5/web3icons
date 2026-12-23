import { generateComponents } from './react-generate-components'
import { generateIndex } from './react-generate-index'
import { generateDynamicImports } from './react-generate-dynamic-imports'
import { generateLookupTables } from './react-generate-lookup-tables'

async function preBuild() {
  await generateComponents()
  generateIndex()
  generateDynamicImports()
  generateLookupTables()
}

preBuild().catch((error) => {
  console.error('Pre-build failed:', error)
  process.exit(1)
})
