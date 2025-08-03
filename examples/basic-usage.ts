import generator from '../src/index'

function main(): void {
  console.log('🎲 Unicode-Gen Examples:')
  console.log('========================')

  // Basic random emoji
  console.log('\n1. Random emoji:')
  console.log(generator.random())

  // Random emoji code
  console.log('\n2. Random emoji code:')
  console.log(generator.random({ type: 'code' }))

  // Random from specific category
  console.log('\n3. Random from face-smiling:')
  console.log(generator.random({ category: 'face-smiling' }))

  // Multiple random emojis
  console.log('\n4. 5 random emojis:')
  console.log(generator.random({ count: 5 }))

  // Multiple codes from category
  console.log('\n5. 3 codes from heart category:')
  console.log(generator.random({ count: 3, category: 'heart', type: 'code' }))

  // Full emoji objects
  console.log('\n6. Full emoji object:')
  console.log(generator.random({ type: 'both' }))

  // Available categories
  console.log('\n7. Available categories:')
  const categories = generator.getCategories()
  console.log(categories.slice(0, 10)) // Show first 10

  // More examples
  console.log('\n8. Random animal emoji:')
  console.log(generator.random({ category: 'animal-mammal' }))

  console.log('\n9. Random food emoji:')
  console.log(generator.random({ category: 'food-fruit' }))

  console.log('\n10. Random transport emoji:')
  console.log(generator.random({ category: 'transport-air' }))

  console.log('\n11. 3 random heart emojis:')
  console.log(generator.random({ count: 3, category: 'heart' }))

  console.log('\n12. Random emoji with code:')
  const emojiWithCode = generator.random({ type: 'both' }) as any
  console.log(`${emojiWithCode.emoji} (${emojiWithCode.code})`)

  console.log('\n13. 5 random codes:')
  console.log(generator.random({ count: 5, type: 'code' }))

  console.log('\n14. Random from multiple categories:')
  const randomCategories = ['face-smiling', 'animal-bird', 'food-prepared']
  const randomCategory = randomCategories[Math.floor(Math.random() * randomCategories.length)]
  console.log(`${generator.random({ category: randomCategory })} (from ${randomCategory})`)

  console.log('\n15. Get all emojis from a small category:')
  const allHearts = generator.getEmojisByCategory('heart')
  console.log(`Heart category has ${allHearts.length} emojis:`)
  console.log(
    allHearts
      .slice(0, 5)
      .map(e => e.emoji)
      .join(' ')
  ) // Show first 5
}

main()
