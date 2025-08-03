import generator from '../src/index.browser'

function main(): void {
  console.log('🎲 Unicode-Gen Embedded Data Example:')
  console.log('=====================================')

  // The generator now works with embedded TypeScript data
  // No external JSON files needed - everything is bundled!

  console.log('\n1. Random emoji (embedded data):')
  console.log(generator.random())

  console.log('\n2. Random from specific category:')
  console.log(generator.random({ category: 'face-smiling' }))

  console.log('\n3. Multiple emojis with codes:')
  console.log(generator.random({ count: 3, type: 'both' }))

  console.log('\n4. Available categories:')
  const categories = generator.getCategories()
  console.log(categories.slice(0, 10)) // Show first 10

  console.log('\n5. Get all emojis from heart category:')
  const hearts = generator.getEmojisByCategory('heart')
  console.log(`Heart category has ${hearts.length} emojis:`)
  console.log(hearts.map(e => e.emoji).join(' '))

  console.log('\n✅ All data is embedded in TypeScript - works everywhere!')
  console.log('🌐 Browser, Node.js, standalone - no external dependencies!')
}

main()
