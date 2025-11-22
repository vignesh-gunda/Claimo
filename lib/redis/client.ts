/**
 * Redis Client Wrapper
 * 
 * Provides connection management and helper functions for Redis operations.
 * Supports both local Redis and Upstash Redis.
 */

import { createClient, RedisClientType } from 'redis';
import type { RedisReceiptData, RedisExpenseMetadata } from '@/types';

/**
 * Redis client singleton instance
 */
let redisClient: RedisClientType | null = null;

/**
 * Default TTL for expense data (7 days in seconds)
 */
export const DEFAULT_TTL = 7 * 24 * 60 * 60; // 7 days

/**
 * Initialize and connect to Redis
 */
export async function getRedisClient(): Promise<RedisClientType> {
  if (redisClient && redisClient.isOpen) {
    return redisClient;
  }

  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  redisClient = createClient({
    url: redisUrl,
    socket: {
      reconnectStrategy: (retries) => {
        // Exponential backoff: 100ms, 200ms, 400ms, 800ms, max 3000ms
        const delay = Math.min(100 * Math.pow(2, retries), 3000);
        console.log(`Redis reconnecting... attempt ${retries + 1}, delay: ${delay}ms`);
        return delay;
      },
    },
  });

  // Error handling
  redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
  });

  redisClient.on('connect', () => {
    console.log('Redis Client Connected');
  });

  redisClient.on('ready', () => {
    console.log('Redis Client Ready');
  });

  redisClient.on('reconnecting', () => {
    console.log('Redis Client Reconnecting...');
  });

  await redisClient.connect();

  return redisClient;
}

/**
 * Disconnect from Redis
 */
export async function disconnectRedis(): Promise<void> {
  if (redisClient && redisClient.isOpen) {
    await redisClient.quit();
    redisClient = null;
    console.log('Redis Client Disconnected');
  }
}

/**
 * Store receipt image in Redis
 * 
 * @param expenseId - Unique expense identifier
 * @param imageBuffer - Receipt image as Buffer
 * @param contentType - MIME type of the image
 * @param userId - User who uploaded the receipt
 * @param ttl - Time to live in seconds (default: 7 days)
 * @returns Redis key where the receipt is stored
 */
export async function storeReceiptImage(
  expenseId: string,
  imageBuffer: Buffer,
  contentType: string,
  userId: string,
  ttl: number = DEFAULT_TTL
): Promise<string> {
  const client = await getRedisClient();
  const key = `expense:${expenseId}:receipt`;

  const receiptData: RedisReceiptData = {
    imageBuffer,
    contentType,
    uploadedAt: new Date(),
    userId,
  };

  // Store as JSON string
  const value = JSON.stringify({
    ...receiptData,
    imageBuffer: imageBuffer.toString('base64'),
    uploadedAt: receiptData.uploadedAt.toISOString(),
  });

  await client.set(key, value, {
    EX: ttl,
  });

  return key;
}

/**
 * Retrieve receipt image from Redis
 * 
 * @param expenseId - Unique expense identifier
 * @returns Receipt data or null if not found
 */
export async function getReceiptImage(
  expenseId: string
): Promise<RedisReceiptData | null> {
  const client = await getRedisClient();
  const key = `expense:${expenseId}:receipt`;

  const value = await client.get(key);

  if (!value) {
    return null;
  }

  const parsed = JSON.parse(value);

  return {
    imageBuffer: Buffer.from(parsed.imageBuffer, 'base64'),
    contentType: parsed.contentType,
    uploadedAt: new Date(parsed.uploadedAt),
    userId: parsed.userId,
  };
}

/**
 * Store expense metadata in Redis
 * 
 * @param metadata - Expense metadata to store
 * @param ttl - Time to live in seconds (default: 7 days)
 * @returns Redis key where the metadata is stored
 */
export async function storeExpenseMetadata(
  metadata: RedisExpenseMetadata,
  ttl: number = DEFAULT_TTL
): Promise<string> {
  const client = await getRedisClient();
  const key = `expense:${metadata.expenseId}:metadata`;

  // Serialize dates to ISO strings
  const value = JSON.stringify({
    ...metadata,
    createdAt: metadata.createdAt.toISOString(),
    updatedAt: metadata.updatedAt.toISOString(),
    extractedData: metadata.extractedData,
    decision: metadata.decision
      ? {
          ...metadata.decision,
          timestamp: metadata.decision.timestamp.toISOString(),
        }
      : undefined,
  });

  await client.set(key, value, {
    EX: ttl,
  });

  return key;
}

/**
 * Retrieve expense metadata from Redis
 * 
 * @param expenseId - Unique expense identifier
 * @returns Expense metadata or null if not found
 */
export async function getExpenseMetadata(
  expenseId: string
): Promise<RedisExpenseMetadata | null> {
  const client = await getRedisClient();
  const key = `expense:${expenseId}:metadata`;

  const value = await client.get(key);

  if (!value) {
    return null;
  }

  const parsed = JSON.parse(value);

  return {
    ...parsed,
    createdAt: new Date(parsed.createdAt),
    updatedAt: new Date(parsed.updatedAt),
    decision: parsed.decision
      ? {
          ...parsed.decision,
          timestamp: new Date(parsed.decision.timestamp),
        }
      : undefined,
  };
}

/**
 * Update expense metadata in Redis
 * 
 * @param expenseId - Unique expense identifier
 * @param updates - Partial metadata updates
 * @returns Updated metadata or null if not found
 */
export async function updateExpenseMetadata(
  expenseId: string,
  updates: Partial<RedisExpenseMetadata>
): Promise<RedisExpenseMetadata | null> {
  const existing = await getExpenseMetadata(expenseId);

  if (!existing) {
    return null;
  }

  const updated: RedisExpenseMetadata = {
    ...existing,
    ...updates,
    updatedAt: new Date(),
  };

  await storeExpenseMetadata(updated);

  return updated;
}

/**
 * Delete expense data from Redis (both receipt and metadata)
 * 
 * @param expenseId - Unique expense identifier
 * @returns Number of keys deleted
 */
export async function deleteExpenseData(expenseId: string): Promise<number> {
  const client = await getRedisClient();
  const receiptKey = `expense:${expenseId}:receipt`;
  const metadataKey = `expense:${expenseId}:metadata`;

  const deleted = await client.del([receiptKey, metadataKey]);

  return deleted;
}

/**
 * Check if expense exists in Redis
 * 
 * @param expenseId - Unique expense identifier
 * @returns True if expense exists
 */
export async function expenseExists(expenseId: string): Promise<boolean> {
  const client = await getRedisClient();
  const metadataKey = `expense:${expenseId}:metadata`;

  const exists = await client.exists(metadataKey);

  return exists === 1;
}

/**
 * Get TTL (time to live) for an expense
 * 
 * @param expenseId - Unique expense identifier
 * @returns TTL in seconds, or -1 if no expiry, or -2 if key doesn't exist
 */
export async function getExpenseTTL(expenseId: string): Promise<number> {
  const client = await getRedisClient();
  const metadataKey = `expense:${expenseId}:metadata`;

  return await client.ttl(metadataKey);
}

/**
 * Extend TTL for an expense
 * 
 * @param expenseId - Unique expense identifier
 * @param additionalSeconds - Additional seconds to add to TTL
 * @returns True if successful
 */
export async function extendExpenseTTL(
  expenseId: string,
  additionalSeconds: number
): Promise<boolean> {
  const client = await getRedisClient();
  const receiptKey = `expense:${expenseId}:receipt`;
  const metadataKey = `expense:${expenseId}:metadata`;

  const currentTTL = await client.ttl(metadataKey);

  if (currentTTL < 0) {
    return false; // Key doesn't exist or has no expiry
  }

  const newTTL = currentTTL + additionalSeconds;

  await Promise.all([
    client.expire(receiptKey, newTTL),
    client.expire(metadataKey, newTTL),
  ]);

  return true;
}
