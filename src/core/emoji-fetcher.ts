import axios from 'axios'
import fs from 'fs/promises'
import path from 'path'
import { parseEmojiFile } from '@/utils/emoji-parser'
import type { ParsedEmojiData } from '@/types/emoji'

/**
 * Fetch emoji data from Unicode Consortium API
 *
 * Downloads the latest emoji test file from the Unicode Consortium.
 * This file contains all standardized emoji data with codes and metadata.
 *
 * @throws {Error} When network request fails or data is unavailable
 * @returns Promise that resolves to raw emoji test file content
 */
export const fetchEmojiData = async (): Promise<string> => {
  const url = 'https://www.unicode.org/Public/emoji/latest/emoji-test.txt'
  try {
    const response = await axios.get(url)
    return response.data
  } catch (error) {
    throw new Error(`Failed to fetch emoji data: ${error}`)
  }
}

/**
 * Generate TypeScript file with embedded emoji data
 *
 * Creates a TypeScript file containing all emoji data as embedded constants.
 * The generated file exports a structured object with version info and emoji data.
 *
 * @param data - Parsed emoji data to embed in the file
 * @param filename - Output filename for the generated TypeScript file
 * @throws {Error} When file creation fails or directory cannot be created
 * @returns Promise that resolves when file is successfully written
 */
export const generateEmbeddedDataFile = async (data: ParsedEmojiData, filename: string): Promise<void> => {
  const embeddedDir = path.join(process.cwd(), 'src', 'embedded')
  try {
    await fs.mkdir(embeddedDir, { recursive: true })
    const filePath = path.join(embeddedDir, filename)
    const tsContent = generateTypeScriptData(data)
    await fs.writeFile(filePath, tsContent, 'utf8')
    console.log(`✅ Generated embedded TypeScript file: ${filename}`)
  } catch (error) {
    throw new Error(`Failed to generate embedded data file: ${error}`)
  }
}

/**
 * Generate TypeScript content with embedded emoji data
 *
 * Converts parsed emoji data into valid TypeScript code.
 * Creates a structured export with version info, statistics, and emoji data.
 *
 * @param data - Parsed emoji data to convert to TypeScript
 * @returns TypeScript file content as a string
 */
const generateTypeScriptData = (data: ParsedEmojiData): string => {
  const totalEmojis = Object.values(data).reduce((sum, emojis) => sum + emojis.length, 0)
  const totalCategories = Object.keys(data).length
  let content = '// Auto-generated emoji data\n'
  content += `// Total: ${totalEmojis} emojis across ${totalCategories} categories\n\n`
  content += 'import type { EmojiData } from \'@/types/emoji\'\n\n'
  content += 'export interface EmbeddedEmojiData {\n'
  content += '  version: string\n'
  content += '  totalEmojis: number\n'
  content += '  totalCategories: number\n'
  content += '  data: Record<string, EmojiData[]>\n'
  content += '}\n\n'
  content += 'const embeddedData: EmbeddedEmojiData = {\n'
  content += '  version: \'1.0.0\',\n'
  content += `  totalEmojis: ${totalEmojis},\n`
  content += `  totalCategories: ${totalCategories},\n`
  content += '  data: {\n'
  for (const [category, emojis] of Object.entries(data)) {
    if (emojis.length === 0) {
      continue
    }
    content += `    '${category}': [\n`
    for (const emoji of emojis) {
      content += `      { code: '${emoji.code}', emoji: '${emoji.emoji}' },\n`
    }
    content += '    ],\n'
  }
  content += '  }\n'
  content += '}\n\n'
  content += 'export default embeddedData\n'
  return content
}

/**
 * Generate individual category files for modular imports
 *
 * Creates separate TypeScript files for each emoji category.
 * Each file exports a category-specific array of emoji data.
 * Also generates an index file that re-exports all categories.
 *
 * @param data - Parsed emoji data organized by subgroup/category
 * @throws {Error} When directory creation or file writing fails
 * @returns Promise that resolves when all category files are created
 */
export const generateCategoryFiles = async (data: ParsedEmojiData): Promise<void> => {
  const embeddedDir = path.join(process.cwd(), 'src', 'embedded', 'categories')
  try {
    await fs.mkdir(embeddedDir, { recursive: true })
    let indexContent = '// Auto-generated category index\n\n'
    for (const [category, emojis] of Object.entries(data)) {
      if (emojis.length === 0) {
        continue
      }
      const safeCategory = category.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
      const filename = `${safeCategory}.ts`
      const filePath = path.join(embeddedDir, filename)
      let categoryContent = `// Auto-generated category: ${category}\n\n`
      categoryContent += 'import type { EmojiData } from \'@/types/emoji\'\n\n'
      categoryContent += `export const ${safeCategory}: EmojiData[] = [\n`
      for (const emoji of emojis) {
        categoryContent += `  { code: '${emoji.code}', emoji: '${emoji.emoji}' },\n`
      }
      categoryContent += ']\n\n'
      categoryContent += `export default ${safeCategory}\n`
      await fs.writeFile(filePath, categoryContent, 'utf8')
      console.log(`✅ Generated category file: ${filename} (${emojis.length} emojis)`)
      indexContent += `export { default as ${safeCategory} } from './${safeCategory}'\n`
    }
    const indexPath = path.join(embeddedDir, 'index.ts')
    await fs.writeFile(indexPath, indexContent, 'utf8')
    console.log('✅ Generated category index file')
  } catch (error) {
    throw new Error(`Failed to generate category files: ${error}`)
  }
}

/**
 * Main function to fetch and process emoji data into embedded TypeScript
 *
 * Orchestrates the complete data generation pipeline:
 * 1. Fetches raw emoji data from Unicode Consortium
 * 2. Parses and processes the data into structured format
 * 3. Generates embedded TypeScript files for universal compatibility
 * 4. Creates individual category files for modular imports
 *
 * @throws {Error} When any step in the data processing pipeline fails
 * @returns Promise that resolves when all files are successfully generated
 */
export const fetchAndProcessEmoji = async (): Promise<void> => {
  try {
    console.log('🔄 Fetching emoji data from Unicode Consortium...')
    const rawData = await fetchEmojiData()
    const dataDir = path.join(process.cwd(), 'data')
    await fs.mkdir(dataDir, { recursive: true })
    await fs.writeFile(path.join(dataDir, 'unicode-raw.txt'), rawData, 'utf8')
    console.log('💾 Saved raw Unicode data for name extraction')
    console.log('📝 Parsing emoji data...')
    const parsedData = parseEmojiFile(rawData)
    console.log('🔧 Generating embedded TypeScript files...')
    await generateEmbeddedDataFile(parsedData, 'emoji-data.ts')
    await generateCategoryFiles(parsedData)
    const totalEmojis = Object.values(parsedData).reduce((sum, emojis) => sum + emojis.length, 0)
    console.log(`✅ Successfully processed ${totalEmojis} emojis across ${Object.keys(parsedData).length} categories`)
    console.log('📦 All data embedded in TypeScript files for universal compatibility')
  } catch (error) {
    console.error('❌ Error processing emoji data:', error)
    process.exit(1)
  }
}
