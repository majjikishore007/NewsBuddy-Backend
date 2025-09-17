import { GoogleGenAI } from '@google/genai';
import { GOOGLE_GENAI_API_KEY } from '../config/credentials.js';

export async function createLLMClient(params) {
  try {
    const ai = new GoogleGenAI({
      apiKey: GOOGLE_GENAI_API_KEY,
    });
    return ai;
  } catch (error) {
    log('Error in creating LLM client', error);
  }
}

export async function generateResponse(agent, query) {
  const response = await agent.models.generateContent({
    model: 'gemini-2.5-flash-lite',
    contents: query,
  });
  console.log(response.text);
  return response.text;
}

const PROMPT = `You are a helpful assistant that helps people find information. Use the following pieces of context to answer the question at the end of about 100 words. If you don't know the answer, just say that you don't know, don't try to make up an answer.

{context}

Question: {question}
Helpful answer in markdown:`;

export function formatPrompt(context, question) {
  return PROMPT.replace('{context}', context).replace('{question}', question);
}
