import { createClient, RedisClientType } from 'redis';

const SLOT_SEARCH_PREFIX = 'slots:search:';
let redisClient: RedisClientType | null = null;
let connectionAttempted = false;

export async function getRedisClient(): Promise<RedisClientType | null> {
  if (redisClient?.isOpen) {
    return redisClient;
  }
  const url = process.env.REDIS_URL;
  if (!url || connectionAttempted) {
    return null;
  }
  connectionAttempted = true;
  try {
    const client = createClient({ url }) as RedisClientType;
    client.on('error', (err) => {
      console.warn('Redis error (caching disabled):', err.message);
    });
    await client.connect();
    redisClient = client;
    console.log('Connected to Redis availability cache');
    return redisClient;
  } catch (err) {
    console.warn('Redis unavailable, continuing without cache:', (err as Error).message);
    redisClient = null;
    return null;
  }
}

export async function getCachedSlotSearch<T>(key: string): Promise<T | null> {
  const client = await getRedisClient();
  if (!client) return null;
  try {
    const raw = await client.get(`${SLOT_SEARCH_PREFIX}${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function setCachedSlotSearch<T>(
  key: string,
  value: T,
  ttlSeconds = 60,
): Promise<void> {
  const client = await getRedisClient();
  if (!client) return;
  try {
    await client.set(`${SLOT_SEARCH_PREFIX}${key}`, JSON.stringify(value), { EX: ttlSeconds });
  } catch {
    // Non-fatal cache write failure
  }
}

export async function invalidateSlotSearchCache(): Promise<void> {
  const client = await getRedisClient();
  if (!client) return;
  try {
    const keys = await client.keys(`${SLOT_SEARCH_PREFIX}*`);
    if (keys.length > 0) {
      await client.del(keys);
    }
  } catch {
    // Non-fatal cache invalidation failure
  }
}
