import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getPineconeIndex } from '@/lib/pinecone'
import { generateEmbedding } from '@/lib/embeddings'
import { Message } from '@/types/chat'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export async function POST(request: NextRequest) {
  try {
    const { message, chatHistory } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Get Pinecone index
    const index = await getPineconeIndex()

    // Generate embedding for the current message
    const messageEmbedding = await generateEmbedding(message)

    // Query Pinecone for similar past conversations
    let contextMessages: Message[] = []
    try {
      const queryResponse = await index.query({
        vector: messageEmbedding,
        topK: 5,
        includeMetadata: true,
      })

      // Extract relevant messages from Pinecone results
      if (queryResponse.matches && queryResponse.matches.length > 0) {
        contextMessages = queryResponse.matches
          .map((match) => {
            if (match.metadata) {
              return {
                id: match.metadata.id as string,
                role: match.metadata.role as 'user' | 'assistant',
                content: match.metadata.content as string,
                timestamp: new Date(match.metadata.timestamp as string),
              } as Message
            }
            return null
          })
          .filter((msg): msg is Message => msg !== null)
      }
    } catch (error) {
      console.error('Error querying Pinecone:', error)
      // Continue without context if Pinecone query fails
    }

    // Store the user message in Pinecone
    try {
      const userMessageId = `msg_${Date.now()}_user`
      await index.upsert([
        {
          id: userMessageId,
          values: messageEmbedding,
          metadata: {
            id: userMessageId,
            role: 'user',
            content: message,
            timestamp: new Date().toISOString(),
          },
        },
      ])
    } catch (error) {
      console.error('Error storing user message in Pinecone:', error)
    }

    // Prepare context for Gemini
    const contextText = contextMessages
      .map((msg) => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n')

    // Build conversation history for Gemini
    const conversationHistory: any[] = []

    // Add recent chat history first
    if (chatHistory && Array.isArray(chatHistory) && chatHistory.length > 0) {
      const recentHistory = chatHistory.slice(-10) // Last 10 messages
      recentHistory.forEach((msg: Message) => {
        conversationHistory.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        })
      })
    }

    // Prepare the current message with context
    let currentMessage = message
    if (contextText) {
      currentMessage = `Previous conversation context:\n${contextText}\n\nCurrent question: ${message}`
    }

    // Get Gemini model (using free tier friendly model)
    const model = genAI.getGenerativeModel({
      model: 'gemini-flash-latest',
      generationConfig: {
        temperature: 0.7, // Controls randomness: 0.0 = deterministic, 1.0+ = more creative
        topP: 0.8, // Nucleus sampling parameter
        topK: 40, // Limits token selection
      },
    })

    let responseText: string

    if (conversationHistory.length > 0) {
      // Start a chat session with history
      const chat = model.startChat({
        history: conversationHistory,
      })

      // Send the current message
      const result = await chat.sendMessage(currentMessage)
      responseText = result.response.text()
    } else {
      // No history, use simple generateContent
      const result = await model.generateContent(currentMessage)
      responseText = result.response.text()
    }

    // Store the assistant response in Pinecone
    try {
      const assistantMessageId = `msg_${Date.now()}_assistant`
      const responseEmbedding = await generateEmbedding(responseText)
      await index.upsert([
        {
          id: assistantMessageId,
          values: responseEmbedding,
          metadata: {
            id: assistantMessageId,
            role: 'assistant',
            content: responseText,
            timestamp: new Date().toISOString(),
          },
        },
      ])
    } catch (error) {
      console.error('Error storing assistant message in Pinecone:', error)
    }

    return NextResponse.json({ response: responseText })
  } catch (error: any) {
    console.error('Error in chat API:', error)
    return NextResponse.json(
      {
        error: 'Failed to process chat message',
        details: error.message || 'Unknown error',
      },
      { status: 500 }
    )
  }
}

