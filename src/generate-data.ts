#!/usr/bin/env tsx

import { fetchAndProcessEmoji } from '@/core/emoji-fetcher'

/**
 * Generate embedded TypeScript data files
 *
 * Creates embedded TypeScript files containing all emoji data for universal
 * compatibility across different environments and build systems.
 *
 * @throws {Error} When the data generation process fails
 * @returns Promise that resolves when all embedded data files are successfully generated
 */
const main = async (): Promise<void> => {
  console.log('🔧 Generating Embedded TypeScript Data...')
  try {
    console.log('📦 Creating embedded data files...')
    await fetchAndProcessEmoji()
    console.log('✅ Embedded TypeScript data generated successfully!')
    console.log('📁 Check src/embedded/ for the generated files')
  } catch (error) {
    console.error('❌ Error generating embedded data:', error)
    process.exit(1)
  }
}

main().catch(error => {
  console.error('❌ Fatal error:', error)
  process.exit(1)
})
