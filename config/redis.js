import { createClient } from 'redis';
import { REDIS_URL } from './credentials.js';

export async function connectRedis() {
  try {
    const client = createClient({
      url: REDIS_URL,
      socket: {
        connectTimeout: 5000, // 5 seconds
        reconnectStrategy: (retries) => {
          if (retries > 3) {
            console.log('Too many retries, giving up...');
            return new Error('Too many retries');
          }
          return Math.min(retries * 1000, 3000);
        },
      },
    });

    client.on('error', function (err) {
      console.error('Redis Client Error:', err);
      throw err;
    });

    client.on('connect', () => {
      console.log('Attempting to connect to Redis...');
    });

    client.on('ready', () => {
      console.log('Successfully connected to Redis and ready to use');
    });

    await client.connect();

    if (!client.isOpen) {
      throw new Error('Redis connection failed');
    }

    return client;
  } catch (error) {
    console.error('Error connecting to Redis:', error);
    throw error; // Re-throw the error to handle it in the calling function
  }
}
