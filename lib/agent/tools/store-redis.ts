/**
 * Store in Redis Tool
 * Stores data in Redis with optional TTL
 */

import { AgentTool } from './base';
import { storeReceiptImage, storeExpenseMetadata } from '@/lib/redis';

interface StoreInRedisInput {
  key: string;
  data: any;
  ttl?: number;
}

interface StoreInRedisOutput {
  success: boolean;
  key: string;
}

/**
 * Tool for storing data in Redis
 */
export class StoreInRedisTool implements AgentTool<StoreInRedisInput, StoreInRedisOutput> {
  name = 'store_in_redis';
  description = 'Stores data in Redis with an optional TTL (time-to-live). Used for storing receipt images and expense metadata.';
  sponsor = 'Redis' as const;
  
  inputSchema = {
    type: 'object' as const,
    properties: {
      key: {
        type: 'string',
        description: 'Redis key to store the data under',
      },
      data: {
        type: 'object',
        description: 'Data to store (will be serialized)',
      },
      ttl: {
        type: 'number',
        description: 'Time-to-live in seconds (default: 604800 = 7 days)',
      },
    },
    required: ['key', 'data'],
  };

  async execute(params: StoreInRedisInput): Promise<StoreInRedisOutput> {
    const { key, data, ttl = 604800 } = params; // Default 7 days

    try {
      // Determine if this is receipt image data or expense metadata
      if (data.imageBuffer && data.contentType) {
        // Store receipt image
        await storeReceiptImage(key, data.imageBuffer, data.contentType, data.userId);
      } else {
        // Store expense metadata
        await storeExpenseMetadata(key, data);
      }

      return {
        success: true,
        key,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to store data in Redis: ${error.message}`);
      }
      throw new Error('Failed to store data in Redis: Unknown error');
    }
  }
}
