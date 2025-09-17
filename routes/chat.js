// backend/routes/chat.js
import express from 'express';
import { getEmbeddings } from '../load.js';
import { createPineconeClient, query_vector } from '../utils/pinecone.js';
import {
  createLLMClient,
  formatPrompt,
  generateResponse,
} from '../utils/llm.js';
import { connectRedis } from '../config/redis.js';

const router = express.Router();

router.post('/chat', async (req, res) => {
  // Get the sessionId and query from the frontend
  try {
    const { sessionId, query } = req.body;

    if (!sessionId || !query) {
      return res
        .status(400)
        .json({ error: 'sessionId and query are required.' });
    }

    // --- RAG LOGIC ---
    // 1. Embed the query
    const queryEmbedding = await getEmbeddings(query);
    console.log('query embenddings', queryEmbedding);

    const { index } = await createPineconeClient();

    // 2. Retrieve relevant chunks from Pinecone
    const retrievedChunks = await query_vector(index, queryEmbedding, 3); // top 3
    console.log('retirverd chunks -----', retrievedChunks);

    // 3. Construct context from retrieved chunks
    const context = retrievedChunks.matches
      .map((match) => match.metadata.text)
      .join('\n\n');
    console.log('context for the lllm', context);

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

    // pushing the message to redis
    const redisClient = await connectRedis();

    await redisClient.append(
      historyKey,
      JSON.stringify({ sender: 'user', text: query })
    );
    await redisClient.append(
      historyKey,
      JSON.stringify({ sender: 'bot', text: botResponse })
    );

    res.json({ answer: botResponse });
  } catch (error) {
    console.error('Redis error:', error);
    res.status(500).json({ error: 'Could not save chat history.' });
  }
});

router.get('/history', async (req, res) => {
  try {
    const { sessionId } = req.query;

    if (!sessionId) {
      return res.status(404).json({ error: 'sessionId is required' });
    }

    const historyKey = `session:${sessionId}`;
    const redisClient = await connectRedis();

    // Get all messages for the session
    const history = await redisClient.get(historyKey);

    if (!history) {
      return res.status(400).json({ error: 'No chat history found' });
    }

    // Parse the string into an array of messages
    const messages = history.split('}{').map((str, index, array) => {
      // Add back the curly braces that were split
      let jsonStr = str;
      if (index === 0) jsonStr = str + '}';
      else if (index === array.length - 1) jsonStr = '{' + str;
      else jsonStr = '{' + str + '}';

      return JSON.parse(jsonStr);
    });

    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({ error: 'Could not fetch chat history' });
  }
});

router.post('/reset', async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    const historyKey = `session:${sessionId}`;
    const redisClient = await connectRedis();

    // Delete the session history
    const result = await redisClient.del(historyKey);

    if (result === 0) {
      return res.status(404).json({
        success: false,
        message: 'No chat history found to delete',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully',
    });
  } catch (error) {
    console.error('Error resetting chat history:', error);
    res.status(500).json({
      success: false,
      error: 'Could not reset chat history',
    });
  }
});

export default router;
