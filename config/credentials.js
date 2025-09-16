import dotenv from 'dotenv';
dotenv.config();

export const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
export const JINA_API_KEY = process.env.JINA_API_KEY;
export const APP_PORT = process.env.PORT || 5000;
export const REDIS_URL = process.env.REDIS_URL;
export const GOOGLE_GENAI_API_KEY = process.env.GOOGLE_GENAI_API_KEY;
export const PINECONE_HOST = process.env.PINECONE_HOST;
