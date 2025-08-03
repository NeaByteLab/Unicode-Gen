import type { EmojiEntry, EmojiData, ParsedEmojiData } from '@/types/emoji'

/**
 * Parse a single emoji line from the Unicode test file
 *
 * @param line - Raw line from emoji-test.txt
 * @returns Parsed emoji entry or null if invalid
 */
export const parseEmojiLine = (line: string): EmojiEntry | null => {
  const trimmed = line.trim()

  if (!trimmed || trimmed.startsWith('#') || !trimmed.includes(';')) {
    return null
  }

  const parts = trimmed.split(';')
  if (parts.length < 2) {
    return null
  }

  const codePoints = parts[0].trim()
  const statusPart = parts[1].trim()

  const statusMatch = statusPart.match(/^(fully-qualified|minimally-qualified|unqualified|component)/)
  if (!statusMatch) {
    return null
  }

  const status = statusMatch[1] as EmojiEntry['status']

  const commentPart = parts[1].substring(statusMatch[0].length).trim()
  const commentMatch = commentPart.match(/#\s*(.+?)\s+E(\d+\.\d+)/)

  if (!commentMatch) {
    if (trimmed.includes('1F600')) {
      console.log(`🔍 Debug line: "${trimmed}"`)
      console.log(`🔍 Comment part: "${commentPart}"`)
    }
    return null
  }

  const name = commentMatch[1].trim()
  const version = commentMatch[2]

  return {
    codePoints,
    status,
    name,
    version
  }
}

/**
 * Convert code points string to actual emoji character
 *
 * @param codePoints - Space-separated hex code points
 * @returns Unicode emoji character
 */
export const codePointsToEmoji = (codePoints: string): string => {
  const codes = codePoints.split(' ').map(cp => parseInt(cp, 16))
  return String.fromCodePoint(...codes)
}

/**
 * Convert emoji entry to simplified data format
 *
 * @param entry - Parsed emoji entry
 * @returns Simplified emoji data
 */
export const entryToEmojiData = (entry: EmojiEntry): EmojiData => {
  const emoji = codePointsToEmoji(entry.codePoints)

  return {
    code: entry.codePoints,
    emoji
  }
}

/**
 * Parse the entire emoji test file content
 *
 * @param content - Raw content from emoji-test.txt
 * @returns Organized emoji data by subgroup
 */
export const parseEmojiFile = (content: string): ParsedEmojiData => {
  const lines = content.split('\n')
  const result: ParsedEmojiData = {}
  let currentSubgroup = ''
  let processedCount = 0
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('# subgroup:')) {
      currentSubgroup = trimmed.replace('# subgroup:', '').trim()
      if (!result[currentSubgroup]) {
        result[currentSubgroup] = []
      }
      console.log(`📁 Found subgroup: ${currentSubgroup}`)
      continue
    }
    if (trimmed.startsWith('# group:') || !currentSubgroup) {
      continue
    }
    const entry = parseEmojiLine(line)
    if (entry && entry.status === 'fully-qualified') {
      const emojiData = entryToEmojiData(entry)
      result[currentSubgroup].push(emojiData)
      processedCount++
    }
  }
  console.log(`📊 Processed ${processedCount} fully-qualified emojis`)
  return result
}
