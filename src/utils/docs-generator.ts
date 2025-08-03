import fs from 'fs/promises'
import path from 'path'
import type { EmojiData } from '@/types/emoji'
import { parseEmojiFile } from '@/utils/emoji-parser'

/**
 * Category information with emoji data
 *
 * Contains category metadata and associated emoji data
 * for documentation generation.
 */
export interface CategoryInfo {
  /** Category name as defined in Unicode standard */
  name: string
  /** Number of emojis in this category */
  count: number
  /** Array of emojis with their names */
  emojis: EmojiWithName[]
}

/**
 * Extended emoji data with name information
 *
 * Combines basic emoji data with human-readable names
 * for comprehensive documentation.
 */
export interface EmojiWithName extends EmojiData {
  /** Human-readable emoji name from Unicode standard */
  name: string
}

/**
 * Documentation generator for Unicode-Gen
 *
 * Creates comprehensive API documentation, category tables,
 * and emoji catalogs from the embedded emoji dataset.
 */
export class DocsGenerator {
  private dataDir: string

  constructor() {
    this.dataDir = path.join(process.cwd(), 'data')
  }

  /**
   * Load all category data with real emoji names
   *
   * @returns Array of category information with emoji data
   */
  async loadCategories(): Promise<CategoryInfo[]> {
    const unicodeDataPath = path.join(process.cwd(), 'data', 'unicode-raw.txt')
    const emojiNames: Record<string, string> = {}
    try {
      const rawData = await fs.readFile(unicodeDataPath, 'utf8')
      const parsedData = parseEmojiFile(rawData)
      for (const [, emojis] of Object.entries(parsedData)) {
        for (const emoji of emojis) {
          const name = this.extractEmojiName(rawData, emoji.code)
          emojiNames[emoji.code] = name
        }
      }
    } catch {
      console.log('⚠️  Could not load Unicode names, using fallback')
    }
    const files = await fs.readdir(this.dataDir)
    const jsonFiles = files.filter(file => file.endsWith('.json'))
    const categories: CategoryInfo[] = []
    for (const file of jsonFiles) {
      const categoryName = file.replace('.json', '')
      const filePath = path.join(this.dataDir, file)
      const content = await fs.readFile(filePath, 'utf8')
      const emojis: EmojiData[] = JSON.parse(content)
      const emojisWithNames: EmojiWithName[] = emojis.map(emoji => ({
        ...emoji,
        name: emojiNames[emoji.code] || this.getFallbackName(emoji.code)
      }))
      categories.push({
        name: categoryName,
        count: emojis.length,
        emojis: emojisWithNames
      })
    }
    return categories.sort((a, b) => b.count - a.count)
  }

  /**
   * Generate category table
   *
   * @param category - Category information to generate table for
   * @returns Formatted markdown table string
   */
  generateCategoryTable(category: CategoryInfo): string {
    const { name, count, emojis } = category
    let table = `\n## ${this.formatCategoryName(name)} (${count} emojis)\n\n`
    table += '| Emoji | Code | Name |\n'
    table += '|-------|------|------|\n'
    const displayEmojis = emojis.slice(0, 20)
    for (const emoji of displayEmojis) {
      const emojiName = emoji.name || this.getFallbackName(emoji.code)
      table += `| ${emoji.emoji} | \`${emoji.code}\` | ${emojiName} |\n`
    }
    if (emojis.length > 20) {
      table += `| ... | ... | ... (+${emojis.length - 20} more) |\n`
    }
    return table
  }

  /**
   * Generate summary table
   *
   * @param categories - Array of category information
   * @returns Formatted summary table string
   */
  generateSummaryTable(categories: CategoryInfo[]): string {
    let table = '\n## 📊 Category Summary\n\n'
    table += '| Category | Count | Sample Emojis |\n'
    table += '|----------|-------|---------------|\n'
    for (const category of categories) {
      const sampleEmojis = category.emojis
        .slice(0, 5)
        .map(e => e.emoji)
        .join(' ')
      const formattedName = this.formatCategoryName(category.name)
      table += `| ${formattedName} | ${category.count} | ${sampleEmojis} |\n`
    }
    return table
  }

  /**
   * Generate API documentation
   *
   * @returns Complete API documentation string
   */
  generateApiDocs(): string {
    return `# Unicode-Gen API Documentation

## 🎲 Random Emoji Generator

Generate random Unicode emojis with flexible options.

### Basic Usage

\`\`\`javascript
import { UnicodeGenerator } from '@neabyte/unicode-gen'

const generator = new UnicodeGenerator()
await generator.loadData()

// Get random emoji (default)
generator.random()  // "😀"

// Get random emoji (explicit)
generator.random({ type: 'emoji' })  // "😀"

// Get random emoji code
generator.random({ type: 'code' })  // "1F600"

// Get multiple random emojis
generator.random({ count: 5 })  // ["😀", "😃", "😄", "😁", "😆"]

// Get multiple emojis (explicit)
generator.random({ count: 5, type: 'emoji' })  // ["😀", "😃", "😄", "😁", "😆"]

// Get from specific category
generator.random({ category: 'face-smiling' })  // "😀"

// Get from category with explicit emoji type
generator.random({ category: 'heart', type: 'emoji' })  // "❤️"

// Get full emoji object
generator.random({ type: 'both' })  // { code: "1F600", emoji: "😀" }
\`\`\`

### API Reference

#### \`generator.random(options?: RandomOptions)\`

**Options:**
- \`count?: number\` - Number of emojis to return (default: 1)
- \`category?: string\` - Specific category to choose from
- \`type?: 'code' | 'emoji' | 'both'\` - Return format (default: 'emoji')

**Type Examples:**
- \`type: 'emoji'\` - Returns emoji characters (default)
- \`type: 'code'\` - Returns Unicode codes
- \`type: 'both'\` - Returns full objects with code and emoji

**Returns:**
- Single emoji: \`string\` or \`EmojiData\`
- Multiple emojis: \`string[]\` or \`EmojiData[]\`

#### \`generator.getCategories()\`

Returns array of available category names.

#### \`generator.getEmojisByCategory(category: string)\`

Returns all emojis in the specified category.

### Available Categories

`
  }

  /**
   * Generate full documentation
   *
   * Creates complete documentation including statistics, category summaries,
   * and individual category catalog files for the Unicode-Gen library.
   *
   * @throws {Error} When file operations fail or data cannot be loaded
   * @returns Promise that resolves when all documentation is generated
   */
  async generateFullDocs(): Promise<void> {
    const categories = await this.loadCategories()
    const totalEmojis = categories.reduce((sum, cat) => sum + cat.count, 0)
    await this.generateCatalogFiles(categories)
    let summary = '# Unicode-Gen Documentation\n\n'
    summary += '## 📊 Statistics\n\n'
    summary += `- **Total Categories:** ${categories.length}\n`
    summary += `- **Total Emojis:** ${totalEmojis}\n`
    summary += `- **Generated:** ${new Date().toISOString()}\n\n`
    summary += this.generateSummaryTable(categories)
    await this.saveDocs(summary, 'README.md')
  }

  /**
   * Generate separate catalog files for each category
   *
   * Creates individual markdown files for each emoji category
   * in the docs/ directory with complete emoji listings.
   *
   * @param categories - Array of category information to process
   * @throws {Error} When directory creation or file writing fails
   * @returns Promise that resolves when all catalog files are created
   */
  async generateCatalogFiles(categories: CategoryInfo[]): Promise<void> {
    const docsDir = path.join(process.cwd(), 'docs')
    await fs.mkdir(docsDir, { recursive: true })
    for (const category of categories) {
      const filename = `${category.name}.md`
      const filePath = path.join(docsDir, filename)
      const content = this.generateCategoryCatalog(category)
      await fs.writeFile(filePath, content, 'utf8')
      console.log(`📄 Generated: ${filename}`)
    }
    console.log(`📁 Generated ${categories.length} category files`)
  }

  /**
   * Generate individual category catalog
   *
   * Creates complete markdown content for a single emoji category
   * including all emojis, usage examples, and metadata.
   *
   * @param category - Category information to generate catalog for
   * @returns Complete category catalog content as markdown string
   */
  generateCategoryCatalog(category: CategoryInfo): string {
    const { name, count, emojis } = category
    const formattedName = this.formatCategoryName(name)
    let content = `# ${formattedName}\n\n`
    content += `**Total:** ${count} emojis\n\n`
    content += '## All Emojis\n\n'
    content += '| Emoji | Code | Name |\n'
    content += '|-------|------|------|\n'
    for (const emoji of emojis) {
      const emojiName = emoji.name || this.getFallbackName(emoji.code)
      content += `| ${emoji.emoji} | \`${emoji.code}\` | ${emojiName} |\n`
    }
    content += '\n## Usage Examples\n\n'
    content += '```javascript\n'
    content += `// Get random emoji from ${formattedName}\n`
    content += `generator.random({ category: '${name}' })\n\n`
    content += `// Get 5 random emojis from ${formattedName}\n`
    content += `generator.random({ count: 5, category: '${name}' })\n\n`
    content += `// Get codes from ${formattedName}\n`
    content += `generator.random({ category: '${name}', type: 'code' })\n`
    content += '```\n'
    return content
  }

  /**
   * Save documentation to file
   *
   * @param content - Documentation content to save
   * @param filename - Output filename
   */
  async saveDocs(content: string, filename = 'API.md'): Promise<void> {
    const docsDir = path.join(process.cwd(), 'docs')
    await fs.mkdir(docsDir, { recursive: true })
    const filePath = path.join(docsDir, filename)
    await fs.writeFile(filePath, content, 'utf8')
    console.log(`📝 Documentation saved to ${filePath}`)
  }

  /**
   * Format category name for display
   *
   * @param name - Raw category name
   * @returns Formatted category name
   */
  private formatCategoryName(name: string): string {
    return name
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  /**
   * Extract emoji name from raw Unicode data
   *
   * @param rawData - Raw Unicode data content
   * @param code - Emoji code to search for
   * @returns Extracted emoji name or fallback
   */
  private extractEmojiName(rawData: string, code: string): string {
    const lines = rawData.split('\n')
    for (const line of lines) {
      const name = this.extractNameFromLine(line, code)
      if (name) {
        return name
      }
    }
    return this.getFallbackName(code)
  }

  /**
   * Extract name from a single line
   *
   * @param line - Raw line from Unicode data
   * @param code - Emoji code to match
   * @returns Extracted name or null if not found
   */
  private extractNameFromLine(line: string, code: string): string | null {
    if (!line.trim().startsWith(code) || !line.includes(';') || !line.includes('#')) {
      return null
    }
    const hashIndex = line.indexOf('#')
    if (hashIndex === -1) {
      return null
    }
    const commentPart = line.substring(hashIndex + 1).trim()
    const eMatch = commentPart.match(/E\d+\.\d+/)
    if (!eMatch) {
      return null
    }
    const eIndex = commentPart.indexOf(eMatch[0])
    const namePart = commentPart.substring(0, eIndex).trim()
    const parts = namePart.split(/\s+/)
    if (parts.length === 1) {
      return commentPart.substring(eIndex + eMatch[0].length).trim()
    } else if (parts.length >= 2) {
      return parts.slice(1).join(' ')
    }
    return null
  }

  /**
   * Get fallback emoji name from code
   *
   * @param code - Emoji code
   * @returns Fallback emoji name
   */
  private getFallbackName(code: string): string {
    const codeMap: Record<string, string> = {
      '1F600': 'grinning face'
    }
    return codeMap[code] || `${code} emoji`
  }
}
