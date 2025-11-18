# Pinecone Configuration Guide

## Setup Instructions

1. **Get your Pinecone API Key:**
   - Sign up at [https://www.pinecone.io/](https://www.pinecone.io/)
   - Navigate to your project dashboard
   - Copy your API key

2. **Create Environment Variables:**
   - Create a `.env.local` file in the root directory
   - Add the following variables:
   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   PINECONE_API_KEY=your_pinecone_api_key_here
   PINECONE_ENVIRONMENT=us-east-1
   PINECONE_INDEX_NAME=chatbot-index
   ```

   **Get Gemini API Key:**
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy and add it to your `.env.local` file

3. **Usage:**
   ```typescript
   import { getPineconeIndex } from "@/lib/pinecone"

   // Get or create an index
   const index = await getPineconeIndex("chatbot-index")

   // Upsert vectors
   await index.upsert([
     {
       id: "vec1",
       values: [0.1, 0.2, 0.3, ...], // Your embedding vector
       metadata: { text: "Your text here" }
     }
   ])

   // Query vectors
   const queryResponse = await index.query({
     vector: [0.1, 0.2, 0.3, ...],
     topK: 10,
     includeMetadata: true
   })
   ```

## Notes

- The default dimension is set to 1536 (OpenAI embeddings)
- The index will be created automatically if it doesn't exist
- Make sure to add `.env.local` to your `.gitignore` file

