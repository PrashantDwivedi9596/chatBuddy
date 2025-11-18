// Text embedding using TF-IDF-like approach
// For production, consider using OpenAI embeddings or another embedding service
export async function generateEmbedding(text: string): Promise<number[]> {
  // Normalize text
  const normalized = text.toLowerCase().trim()
  const words = normalized.split(/\s+/).filter((w) => w.length > 0)

  if (words.length === 0) {
    return new Array(1536).fill(0)
  }

  // Create a vocabulary-based embedding
  const embedding = new Array(1536).fill(0)

  // Use character n-grams and word hashing
  words.forEach((word, wordIndex) => {
    // Word-level hash
    let wordHash = 0
    for (let i = 0; i < word.length; i++) {
      wordHash = word.charCodeAt(i) + ((wordHash << 5) - wordHash)
    }

    // Character n-grams (2-3 chars)
    for (let n = 2; n <= 3; n++) {
      for (let i = 0; i <= word.length - n; i++) {
        const ngram = word.substring(i, i + n)
        let ngramHash = 0
        for (let j = 0; j < ngram.length; j++) {
          ngramHash = ngram.charCodeAt(j) + ((ngramHash << 5) - ngramHash)
        }
        const pos = Math.abs(ngramHash) % 1536
        embedding[pos] += 1 / (wordIndex + 1) / (n - 1)
      }
    }

    // Word position hash
    const wordPos = Math.abs(wordHash) % 1536
    embedding[wordPos] += 1 / (wordIndex + 1)
  })

  // Add sentence-level features
  const sentenceHash = normalized
    .split('')
    .reduce((hash, char) => char.charCodeAt(0) + ((hash << 5) - hash), 0)
  const sentencePos = Math.abs(sentenceHash) % 1536
  embedding[sentencePos] += 0.1

  // Normalize the embedding vector
  const magnitude = Math.sqrt(
    embedding.reduce((sum, val) => sum + val * val, 0)
  )

  if (magnitude === 0) {
    return embedding
  }

  return embedding.map((val) => val / magnitude)
}

