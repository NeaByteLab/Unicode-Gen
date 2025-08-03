#!/usr/bin/env tsx

import generator from '../src/index'

function testErrorHandling(): void {
  console.log('🧪 Testing Error Handling:')
  console.log('==========================')

  // Test 1: Invalid count
  try {
    console.log('\n1. Testing invalid count (0):')
    generator.random({ count: 0 })
  } catch (error) {
    console.log('✅ Caught error:', (error as Error).message)
  }

  // Test 2: Invalid count type
  try {
    console.log('\n2. Testing invalid count type:')
    generator.random({ count: -1 as any })
  } catch (error) {
    console.log('✅ Caught error:', (error as Error).message)
  }

  // Test 3: Invalid type
  try {
    console.log('\n3. Testing invalid type:')
    generator.random({ type: 'invalid' as any })
  } catch (error) {
    console.log('✅ Caught error:', (error as Error).message)
  }

  // Test 4: Invalid category
  try {
    console.log('\n4. Testing invalid category:')
    generator.random({ category: 'non-existent-category' })
  } catch (error) {
    console.log('✅ Caught error:', (error as Error).message)
  }

  // Test 5: Empty category
  try {
    console.log('\n5. Testing empty category:')
    generator.random({ category: '' })
  } catch (error) {
    console.log('✅ Caught error:', (error as Error).message)
  }

  // Test 6: Too large count
  try {
    console.log('\n6. Testing too large count:')
    generator.random({ count: 10000 })
  } catch (error) {
    console.log('✅ Caught error:', (error as Error).message)
  }

  // Test 7: Get categories before data loaded (should work with embedded data)
  console.log('\n7. Testing getCategories():')
  try {
    const categories = generator.getCategories()
    console.log('✅ Categories loaded:', categories.length)
  } catch (error) {
    console.log('❌ Error:', (error as Error).message)
  }

  // Test 8: Get emojis from invalid category
  try {
    console.log('\n8. Testing getEmojisByCategory with invalid category:')
    generator.getEmojisByCategory('invalid-category')
  } catch (error) {
    console.log('✅ Caught error:', (error as Error).message)
  }

  // Test 9: Valid operations should work
  console.log('\n9. Testing valid operations:')
  try {
    const emoji = generator.random()
    console.log('✅ Random emoji:', emoji)

    const emojis = generator.random({ count: 3, category: 'heart' })
    console.log('✅ 3 heart emojis:', emojis)

    const code = generator.random({ type: 'code' })
    console.log('✅ Random code:', code)
  } catch (error) {
    console.log('❌ Unexpected error:', (error as Error).message)
  }

  console.log('\n🎉 Error handling tests completed!')
}

testErrorHandling()
