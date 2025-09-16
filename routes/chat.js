// backend/routes/chat.js
import express from 'express';
import { getEmbeddings } from '../load.js';
import { createPineconeClient, query_vector } from '../utils/pinecone.js';
import {
  createLLMClient,
  formatPrompt,
  generateResponse,
} from '../utils/llm.js';
// import redisClient from '../redisClient'; // Your configured Redis client

const router = express.Router();

router.post('/chat', async (req, res) => {
  // Get the sessionId and query from the frontend
  const { sessionId, query } = req.body;

  if (!sessionId || !query) {
    return res.status(400).json({ error: 'sessionId and query are required.' });
  }

  // --- RAG LOGIC ---
  // 1. Embed the query
  const queryEmbedding = await getEmbeddings(query);
  const { index } = await createPineconeClient();

  // 2. Retrieve relevant chunks from Pinecone
  const retrievedChunks = await query_vector(index, queryEmbedding, 3); // top 3

  // 3. Construct context from retrieved chunks
  const context = retrievedChunks.matches
    .map((match) => match.metadata.text)
    .join('\n\n');

  // 4. Format the prompt
  const prompt = formatPrompt(context, query);

  // 5. Prepare contents for Gemini
  const contents = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  // 6. Create LLM client and generate response
  const agent = await createLLMClient();
  const botResponse = await generateResponse(agent, contents);

  // --- Use the sessionId as the key for Redis ---
  const historyKey = `session:${sessionId}`;
  console.log('query:', query);
  console.log('sessionId:', sessionId);

  try {
    // await redisClient.rpush(
    //   historyKey,
    //   JSON.stringify({ sender: 'user', text: query })
    // );
    // await redisClient.rpush(
    //   historyKey,
    //   JSON.stringify({ sender: 'bot', text: botResponse })
    // );

    res.json({ answer: botResponse });
  } catch (error) {
    console.error('Redis error:', error);
    res.status(500).json({ error: 'Could not save chat history.' });
  }
});

export default router;
