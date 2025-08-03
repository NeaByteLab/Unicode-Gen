/**
 * Simplified emoji data structure
 *
 * Contains the essential emoji information including Unicode code
 * and the actual emoji character for display and processing.
 */
export interface EmojiData {
  /** Unicode code points as space-separated hex values */
  code: string
  /** Actual emoji character for display */
  emoji: string
}

/**
 * Raw emoji entry from Unicode test file
 *
 * Represents a complete emoji entry as parsed from the Unicode
 * Consortium emoji-test.txt file with full metadata.
 */
export interface EmojiEntry {
  /** Unicode code points as space-separated hex values */
  codePoints: string
  /** Emoji qualification status from Unicode standard */
  status: 'fully-qualified' | 'minimally-qualified' | 'unqualified' | 'component'
  /** Human-readable emoji name */
  name: string
  /** Unicode version when emoji was introduced */
  version: string
}

/**
 * Parsed emoji data organized by subgroup
 *
 * Contains all emoji data organized by Unicode subgroup categories.
 * Each key represents a subgroup name with an array of emoji data.
 */
export interface ParsedEmojiData {
  [subgroup: string]: EmojiData[]
}
