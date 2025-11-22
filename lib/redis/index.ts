/**
 * Redis Module
 * 
 * Exports all Redis-related functionality
 */

// Client functions
export {
  getRedisClient,
  disconnectRedis,
  storeReceiptImage,
  getReceiptImage,
  storeExpenseMetadata,
  getExpenseMetadata,
  updateExpenseMetadata,
  deleteExpenseData,
  expenseExists,
  getExpenseTTL,
  extendExpenseTTL,
  DEFAULT_TTL,
} from './client';

// Utility functions
export {
  generateExpenseId,
  generateRedisKey,
  parseExpenseIdFromKey,
  isValidExpenseId,
  calculateBackoff,
  sleep,
} from './utils';

// Retry logic
export {
  withRetry,
  wrapRedisClientWithRetry,
  RedisRetryError,
  type RetryOptions,
} from './retry';
