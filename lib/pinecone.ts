import { Pinecone } from '@pinecone-database/pinecone'

// Initialize Pinecone client
export async function getPineconeClient() {
  const apiKey = process.env.PINECONE_API_KEY
  const environment = process.env.PINECONE_ENVIRONMENT || 'us-east-1'

  if (!apiKey) {
    throw new Error('PINECONE_API_KEY environment variable is not set')
  }

  const pinecone = new Pinecone({
    apiKey: apiKey,
  })

  return pinecone
}

// Get or create an index
export async function getPineconeIndex(indexName: string = 'chatbot-index') {
  const pinecone = await getPineconeClient()

  // List existing indexes
  const indexes = await pinecone.listIndexes()
  const indexExists = indexes.indexes?.some((idx) => idx.name === indexName)

  if (!indexExists) {
    // Create index if it doesn't exist
    await pinecone.createIndex({
      name: indexName,
      dimension: 1536, // Default dimension for OpenAI embeddings
      metric: 'cosine',
      spec: {
        serverless: {
          cloud: 'aws',
          region: 'us-east-1',
        },
      },
    })
  }

  return pinecone.index(indexName)
}
