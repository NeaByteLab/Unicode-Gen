#!/usr/bin/env tsx

import { fetchAndProcessEmoji } from '@/core/emoji-fetcher'

/**
 * Main entry point for fetching and processing Unicode emoji data
 *
 * Orchestrates the complete emoji data pipeline by fetching raw data
 * from the Unicode Consortium and processing it into embedded TypeScript files.
 *
 * @throws {Error} When the data fetching or processing pipeline fails
 * @returns Promise that resolves when all emoji data is successfully processed
 */
const main = async (): Promise<void> => {
  console.log('🚀 Unicode-Gen: Fetching emoji data...')
  await fetchAndProcessEmoji()
  console.log('✨ Done! Check the data/ directory for generated JSON files.')
}

main().catch(error => {
  console.error('❌ Fatal error:', error)
  process.exit(1)
})
