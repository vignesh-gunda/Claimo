/**
 * Redis Utility Functions
 * 
 * Helper functions for ID generation and Redis operations
 */

import { randomBytes } from 'crypto';

/**
 * Generate a unique expense ID
 * Format: exp_<timestamp>_<random>
 * 
 * @returns Unique expense identifier
 */
export function generateExpenseId(): string {
  const timestamp = Date.now();
  const random = randomBytes(6).toString('hex');
  return `exp_${timestamp}_${random}`;
}

/**
 * Generate a unique Redis key for an expense
 * 
 * @param expenseId - Expense identifier
 * @param suffix - Key suffix (e.g., 'receipt', 'metadata')
 * @returns Redis key
 */
export function generateRedisKey(expenseId: string, suffix: string): string {
  return `expense:${expenseId}:${suffix}`;
}

/**
 * Parse expense ID from Redis key
 * 
 * @param key - Redis key
 * @returns Expense ID or null if invalid format
 */
export function parseExpenseIdFromKey(key: string): string | null {
  const match = key.match(/^expense:([^:]+):/);
  return match ? match[1] : null;
}

/**
 * Validate expense ID format
 * 
 * @param expenseId - Expense identifier to validate
 * @returns True if valid format
 */
export function isValidExpenseId(expenseId: string): boolean {
  return /^exp_\d+_[a-f0-9]{12}$/.test(expenseId);
}

/**
 * Calculate exponential backoff delay
 * 
 * @param attempt - Retry attempt number (0-indexed)
 * @param baseDelay - Base delay in milliseconds
 * @param maxDelay - Maximum delay in milliseconds
 * @returns Delay in milliseconds
 */
export function calculateBackoff(
  attempt: number,
  baseDelay: number = 100,
  maxDelay: number = 3000
): number {
  const delay = baseDelay * Math.pow(2, attempt);
  return Math.min(delay, maxDelay);
}

/**
 * Sleep for specified milliseconds
 * 
 * @param ms - Milliseconds to sleep
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
