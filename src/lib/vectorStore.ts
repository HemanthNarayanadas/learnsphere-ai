import { getEmbedding } from './gemini';

export interface Chunk {
  text: string;
  pageNumber: number;
  embedding: number[];
}

// Cosine similarity between two vectors
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Split text into overlapping chunks
export function chunkText(text: string, chunkSize = 800, overlap = 150): { text: string; pageNumber: number }[] {
  const chunks: { text: string; pageNumber: number }[] = [];
  
  // Clean text and split roughly by pages (using form-feed character \f or page markers if present)
  // If no markers, we split by paragraphs/characters.
  const pages = text.split(/\f|\[Page \d+\]/);
  
  pages.forEach((pageText, pageIdx) => {
    const pageNum = pageIdx + 1;
    const cleanedText = pageText.replace(/\s+/g, ' ').trim();
    if (cleanedText.length < 5) return;
    
    let index = 0;
    while (index < cleanedText.length) {
      const chunk = cleanedText.slice(index, index + chunkSize);
      if (chunk.trim().length > 10) {
        chunks.push({ text: chunk, pageNumber: pageNum });
      }
      index += (chunkSize - overlap);
      
      // Prevent infinite loops if progress is 0
      if (chunkSize <= overlap) break;
    }
  });

  // If we couldn't split by pages, fall back to pure text-based chunking
  if (chunks.length === 0 && text.trim().length > 0) {
    const cleanedText = text.replace(/\s+/g, ' ').trim();
    let index = 0;
    while (index < cleanedText.length) {
      const chunk = cleanedText.slice(index, index + chunkSize);
      chunks.push({ text: chunk, pageNumber: Math.floor(index / 3000) + 1 });
      index += (chunkSize - overlap);
      if (chunkSize <= overlap) break;
    }
  }
  
  return chunks;
}

// Generate embeddings for chunks
export async function embedChunks(chunks: { text: string; pageNumber: number }[]): Promise<Chunk[]> {
  const embeddedChunks: Chunk[] = [];
  
  for (const chunk of chunks) {
    try {
      const embedding = await getEmbedding(chunk.text);
      embeddedChunks.push({
        text: chunk.text,
        pageNumber: chunk.pageNumber,
        embedding
      });
    } catch (e) {
      console.error('Failed embedding chunk:', chunk.text.slice(0, 30), e);
    }
  }
  
  return embeddedChunks;
}

// Query vector chunks for closest matches
export async function querySimilarity(
  query: string, 
  chunks: Chunk[], 
  topK = 4
): Promise<{ text: string; pageNumber: number; score: number }[]> {
  try {
    const queryVector = await getEmbedding(query);
    
    const scored = chunks.map(chunk => {
      const score = cosineSimilarity(queryVector, chunk.embedding);
      return {
        text: chunk.text,
        pageNumber: chunk.pageNumber,
        score
      };
    });
    
    // Sort descending by score
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  } catch (error) {
    console.error('Similarity search error:', error);
    return [];
  }
}
