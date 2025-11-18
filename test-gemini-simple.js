// Simple test using REST API directly (works better for free tier)
require('dotenv').config({ path: '.env' })
const https = require('https')

const apiKey = process.env.GEMINI_API_KEY

if (!apiKey) {
  console.error('❌ Error: GEMINI_API_KEY not found')
  console.log('Please set it in .env file')
  process.exit(1)
}

console.log('🔑 Testing Gemini API (Free Tier)...')
console.log(`API Key: ${apiKey.substring(0, 10)}...\n`)

// First, list available models
async function listModels() {
  return new Promise((resolve, reject) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`

    https.get(url, (res) => {
      let data = ''
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => {
        try {
          const models = JSON.parse(data)
          if (models.models) {
            const availableModels = models.models
              .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
              .map(m => m.name.replace('models/', ''))
            resolve(availableModels)
          } else {
            reject(new Error('No models found'))
          }
        } catch (e) {
          reject(e)
        }
      })
    }).on('error', reject)
  })
}

// Test with a model
async function testModel(modelName) {
  return new Promise((resolve, reject) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`

    const postData = JSON.stringify({
      contents: [{
        parts: [{
          text: 'Say hello in one sentence.'
        }]
      }]
    })

    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }

    const req = https.request(url, options, (res) => {
      let data = ''
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const response = JSON.parse(data)
            resolve(response)
          } catch (e) {
            reject(new Error(`Parse error: ${e.message}`))
          }
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`))
        }
      })
    })

    req.on('error', reject)
    req.write(postData)
    req.end()
  })
}

async function main() {
  try {
    console.log('📋 Fetching available models...\n')
    const models = await listModels()

    console.log('Available models for generateContent:')
    models.forEach(m => console.log(`  - ${m}`))
    console.log('')

    // Try the first available model
    if (models.length > 0) {
      const modelToTest = models[0]
      console.log(`🧪 Testing with: ${modelToTest}\n`)

      const response = await testModel(modelToTest)
      const text = response.candidates[0].content.parts[0].text

      console.log('✅ Success! API Key is working.\n')
      console.log('Response:')
      console.log(text)
    } else {
      console.log('❌ No available models found')
    }
  } catch (error) {
    console.error('❌ Error occurred:')
    console.error(error.message)

    if (error.message.includes('429')) {
      console.error('\n💡 Rate limit exceeded. Your API key is valid but you need to wait.')
    } else if (error.message.includes('401') || error.message.includes('403')) {
      console.error('\n💡 API key might be invalid or missing permissions.')
    }
  }
}

main()

