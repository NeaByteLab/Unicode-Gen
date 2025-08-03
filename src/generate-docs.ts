#!/usr/bin/env tsx

import { DocsGenerator } from '@/utils/docs-generator'

/**
 * Generate comprehensive API documentation with category tables
 *
 * Creates complete documentation including API reference, usage examples,
 * and category-specific emoji tables for the Unicode-Gen library.
 *
 * @throws {Error} When the documentation generation process fails
 * @returns Promise that resolves when all documentation files are successfully generated
 */
const main = async (): Promise<void> => {
  console.log('📚 Generating Unicode-Gen Documentation...')
  const docsGenerator = new DocsGenerator()
  try {
    console.log('📖 Creating documentation...')
    await docsGenerator.generateFullDocs()
    console.log('✅ Documentation generated successfully!')
    console.log('📁 Check docs/README.md for the complete documentation')
  } catch (error) {
    console.error('❌ Error generating documentation:', error)
    process.exit(1)
  }
}

main().catch(error => {
  console.error('❌ Fatal error:', error)
  process.exit(1)
})
