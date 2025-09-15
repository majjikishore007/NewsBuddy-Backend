import expess from 'express';
import { extract_data } from './extract.js';
import { APP_PORT, PINECONE_API_KEY } from './config.js';
import { Pinecone } from '@pinecone-database/pinecone';
import e from 'express';

const app = expess();

// define the pinecone vector db client

const pc = new Pinecone({
  apiKey: PINECONE_API_KEY,
});
const indexList = await pc.listIndexes();
console.log('Pinecone Indexes:', indexList);

const index = pc.index(
  'newsbuddy-index',
  'https://newsbuddy-index-153b9f8.svc.aped-4627-b74a.pinecone.io'
);
// console.log(index);

if (!index) {
  console.log('Creating index: newsbuddy-index');
  await pc.createIndex({
    name: 'newsbuddy-index',
    dimension: 1024,
    metric: 'cosine',
    spec: {
      serverless: {
        cloud: 'aws',
        region: 'us-east-1',
      },
    },
    deletionProtection: 'disabled',
  });
} else {
  console.log('Index already exists:', index.namespace);
}

// start scraping
extract_data(pc, index);

app.get('/', (req, res) => {
  res.send('API is running....');
});

app.listen(APP_PORT, () => {
  console.log(`Server is running on port ${APP_PORT}`);
});
