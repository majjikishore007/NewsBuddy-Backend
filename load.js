import { v4 as uuidv4 } from 'uuid';
import { JINA_API_KEY } from './config.js';

// make chunks
export async function getEmbeddings(chunk) {
  console.log('Getting embeddings for chunk:', chunk);
  console.log('JINA_API_KEY:', JINA_API_KEY);

  try {
    const response = await fetch('https://api.jina.ai/v1/embeddings', {
      method: 'POST',
      body: JSON.stringify({
        // The input is an array with just one item: our chunk
        input: [chunk],
        model: 'jina-embeddings-v3',
      }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + JINA_API_KEY,
      },
    });

    const data = await response.json();
    return data.data[0].embedding;
  } catch (error) {
    console.error('Error fetching embeddings:', error);
  }
}

export async function prepareEmbeddings(embedding, url, chunk) {
  const record = {
    id: uuidv4(),
    values: embedding,
    metadata: {
      source: url,
      text: chunk,
    },
  };
  return record;
}
