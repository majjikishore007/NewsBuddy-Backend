import { createClient } from 'redis';
import { REDIS_URL } from './credentials.js';

export async function connectRedis() {
  try {
    const client = createClient({
      url: REDIS_URL,
    });

    client.on('error', function (err) {
      throw err;
    });
    await client.connect();
    await client.set('foo', 'bar');
    await client.get('foo'); // 'bar'
    console.log('Connected to Redis');

    return client;
  } catch (error) {
    console.error('Error connecting to Redis:', error);
  }
}
