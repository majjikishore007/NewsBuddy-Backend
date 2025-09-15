import dotenv from 'dotenv';
dotenv.config();

export const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
export const JINA_API_KEY = process.env.JINA_API_KEY;
export const APP_PORT = process.env.PORT || 5000;
