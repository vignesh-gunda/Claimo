/**
 * Redis Retry Logic
 * 
 * Implements exponential backoff retry mechanism for Redis operations
 * Requirement 10.3: Retry up to 3 times before returning error
 */

import { calculateBackoff, sleep } from './utils';
import { ErrorCode } from '@/types';

/**
 * Retry configuration
 */
export interface RetryOptions {
  maxAttempts?: number;
  baseDelay?: number;
  maxDelay?: number;
  onRetry?: (attempt: number, error: Error) => void;
}

/**
 * Default retry options
 */
const DEFAULT_RETRY_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  baseDelay: 100,
  maxDelay: 3000,
  onRetry: (attempt, error) => {
    console.log(`Retry attempt ${attempt + 1} after error:`, error.message);
  },
};

/**
 * Execute a Redis operation with retry logic
 * 
 * Implements exponential backoff: 100ms, 200ms, 400ms
 * 
 * @param operation - Async function to execute
 * @param options - Retry configuration
 * @returns Result of the operation
 * @throws Error if all retry attempts fail
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const config = { ...DEFAULT_RETRY_OPTIONS, ...options };
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < config.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      // Don't retry on the last attempt
      if (attempt === config.maxAttempts - 1) {
        break;
      }

      // Call retry callback
      config.onRetry(attempt, lastError);

      // Calculate and wait for backoff delay
      const delay = calculateBackoff(attempt, config.baseDelay, config.maxDelay);
      await sleep(delay);
    }
  }

  // All retries failed
  throw new RedisRetryError(
    `Redis operation failed after ${config.maxAttempts} attempts`,
    lastError!,
    config.maxAttempts
  );
}

/**
 * Custom error for retry failures
 */
export class RedisRetryError extends Error {
  public readonly code = ErrorCode.REDIS_FAILURE;
  public readonly originalError: Error;
  public readonly attempts: number;
  public readonly retryable = false; // Already retried

  constructor(message: string, originalError: Error, attempts: number) {
    super(message);
    this.name = 'RedisRetryError';
    this.originalError = originalError;
    this.attempts = attempts;

    // Maintain proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, RedisRetryError);
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      attempts: this.attempts,
      originalError: {
        name: this.originalError.name,
        message: this.originalError.message,
      },
      retryable: this.retryable,
    };
  }
}

/**
 * Wrap Redis client methods with retry logic
 * 
 * @param client - Redis client instance
 * @param options - Retry configuration
 * @returns Wrapped client with retry logic
 */
export function wrapRedisClientWithRetry<T extends object>(
  client: T,
  options: RetryOptions = {}
): T {
  const handler: ProxyHandler<T> = {
    get(target, prop) {
      const original = target[prop as keyof T];

      // Only wrap async methods
      if (typeof original === 'function') {
        return async function (this: any, ...args: any[]) {
          return withRetry(
            () => original.apply(target, args),
            options
          );
        };
      }

      return original;
    },
  };

  return new Proxy(client, handler);
}
