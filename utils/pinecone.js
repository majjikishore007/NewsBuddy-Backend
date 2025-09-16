import { Pinecone } from '@pinecone-database/pinecone';
import { PINECONE_API_KEY, PINECONE_HOST } from '../config/credentials.js';

export async function createPineconeClient() {
  const pc = new Pinecone({
    apiKey: PINECONE_API_KEY,
  });
  const index = pc.index('newsbuddy-index', PINECONE_HOST);
  return { pc, index };
}

export async function upsert(index, vectors) {
  await index.upsert([vectors]);
  console.log('Upserted vectors:', vectors);
}

export async function query_vector(index, queryVector, topK = 3) {
  const queryResponse = await index.query({
    vector: queryVector,
    topK: topK,
    // includeValues: true,
    includeMetadata: true, // Add this line to fetch metadata
  });
  return queryResponse;
}
