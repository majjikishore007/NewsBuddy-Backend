import express from 'express';
import cors from 'cors';
import { APP_PORT } from './config/credentials.js';
import chatRoutes from './routes/chat.js';
import { connectRedis } from './config/redis.js';
import { createLLMClient, generateResponse } from './utils/llm.js';
import { extract_data } from './extract.js';
import { createPineconeClient } from './utils/pinecone.js';

const app = express();

// define the pinecone vector db client

// start scraping
const { pc, index } = await createPineconeClient();
// extract_data(pc, index);

// app.use(express.json());

// connect to redis
// await connectRedis();
// const agent = await createLLMClient();
// console.log(
//   await generateResponse(agent, 'define artificial intelligence in 100 words')
// );

// middleware to parse JSON bodies
app.use(express.json());
app.use(
  cors({
    origin: 'http://localhost:3000',
  })
);
// routes
app.get('/', (req, res) => {
  res.status(200).send('Server is up and running');
});

app.use('/api', chatRoutes);

app.listen(APP_PORT, () => {
  console.log(`Server is running on port ${APP_PORT}`);
});
