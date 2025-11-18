// Simple test script for Gemini API
require('dotenv').config({ path: '.env' })
const { GoogleGenerativeAI } = require('@google/generative-ai')

// Try to get API key from environment variable first, then from .env.local
const apiKey = process.env.GEMINI_API_KEY

if (!apiKey) {
  console.error('❌ Error: GEMINI_API_KEY not found in environment variables')
  console.log('Please set it in .env.local file or as environment variable')
  process.exit(1)
}

console.log('🔑 Testing Gemini API...')
console.log(`API Key: ${apiKey.substring(0, 10)}...\n`)

const genAI = new GoogleGenerativeAI(apiKey)
// For free tier, try these models in order
const modelsToTry = [
  'gemini-1.5-flash-latest',
  'gemini-1.5-pro-latest',
  'gemini-pro',
]
let model = null

// Try to find a working model
for (const modelName of modelsToTry) {
  try {
    model = genAI.getGenerativeModel({ model: modelName })
    console.log(`Trying model: ${modelName}...`)
    break
  } catch (e) {
    continue
  }
}

if (!model) {
  // Fallback to gemini-1.5-flash (most common free tier model)
  model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
}

async function test() {
  try {
    const result = await model.generateContent('Say hello in one sentence.')
    const response = result.response
    const text = response.text()

    console.log('✅ Success! API Key is working.\n')
    console.log('Response:')
    console.log(text)
  } catch (error) {
    console.error('❌ Error occurred:')
    console.error(error.message)
    if (error.message.includes('API_KEY')) {
      console.error(
        '\n💡 Tip: Make sure your API key is valid and has proper permissions.'
      )
    }
    process.exit(1)
  }
}

test()
