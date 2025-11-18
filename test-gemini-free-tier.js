// Simple test for free tier Gemini API
require('dotenv').config({ path: '.env' })

const apiKey = process.env.GEMINI_API_KEY

if (!apiKey) {
  console.error('❌ Error: GEMINI_API_KEY not found in .env file')
  process.exit(1)
}

console.log('🔑 Testing Gemini API (Free Tier)...')
console.log(`API Key: ${apiKey.substring(0, 10)}...\n`)

// Use a free tier friendly model
const modelName = 'gemini-flash-latest' // or 'gemini-2.0-flash-lite' for free tier
const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`

const https = require('https')

const postData = JSON.stringify({
  contents: [
    {
      parts: [
        {
          text: 'Say hello in one sentence.',
        },
      ],
    },
  ],
  generationConfig: {
    temperature: 0.1, // Controls randomness: 0.0 = deterministic, 1.0+ = more creative
    topP: 0.5, // Nucleus sampling parameter
    topK: 80, // Limits token selection
  },
})

const options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData),
  },
}

console.log(`🧪 Testing with model: ${modelName}\n`)

const req = https.request(url, options, (res) => {
  let data = ''
  res.on('data', (chunk) => {
    data += chunk
  })
  res.on('end', () => {
    if (res.statusCode === 200) {
      try {
        const response = JSON.parse(data)
        const text = response.candidates[0].content.parts[0].text
        console.log('✅ Success! API Key is working.\n')
        console.log('Response:')
        console.log(text)
      } catch (e) {
        console.error('❌ Error parsing response:', e.message)
        console.log('Raw response:', data)
      }
    } else if (res.statusCode === 429) {
      console.log('⚠️  Rate limit exceeded (429)')
      console.log('✅ Your API key is VALID, but you need to wait a bit.')
      console.log('\n💡 This means your API key is working correctly!')
      console.log('   Just wait a few seconds and try again.')
    } else {
      console.error(`❌ Error: HTTP ${res.statusCode}`)
      console.log('Response:', data)
    }
  })
})

req.on('error', (error) => {
  console.error('❌ Request error:', error.message)
})

req.write(postData)
req.end()
