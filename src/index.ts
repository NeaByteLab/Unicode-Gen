import { UnicodeGenerator } from '@/core/unicode-generator'

/**
 * Default UnicodeGenerator instance with pre-loaded data
 *
 * Provides immediate access to emoji generation functionality.
 * Data is loaded automatically when the module is imported.
 */
const generator = new UnicodeGenerator()
generator.loadData().catch(error => {
  console.error('Failed to load Unicode-Gen data:', error)
})

// Export the instance as default
export default generator

// Export other utilities
export { fetchAndProcessEmoji } from '@/core/emoji-fetcher'
export { parseEmojiFile, codePointsToEmoji } from '@/utils/emoji-parser'
export { UnicodeGenerator } from '@/core/unicode-generator'
export type { EmojiData, EmojiEntry, ParsedEmojiData } from '@/types/emoji'
export type { RandomOptions } from '@/core/unicode-generator'
