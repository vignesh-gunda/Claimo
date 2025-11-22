/**
 * Tests for Redis Storage Layer
 * Validates Redis client, storage functions, and retry logic
 */

import {
  generateExpenseId,
  generateRedisKey,
  parseExpenseIdFromKey,
  isValidExpenseId,
  calculateBackoff,
  withRetry,
  RedisRetryError,
} from '../lib/redis';
import type { RedisExpenseMetadata, ExpenseStatus } from '../types';

describe('Redis Storage Layer', () => {
  describe('Expense ID Generation', () => {
    test('generateExpenseId creates unique IDs', () => {
      const id1 = generateExpenseId();
      const id2 = generateExpenseId();

      expect(id1).not.toBe(id2);
      expect(id1).toMatch(/^exp_\d+_[a-f0-9]{12}$/);
      expect(id2).toMatch(/^exp_\d+_[a-f0-9]{12}$/);
    });

    test('generateExpenseId format is correct', () => {
      const id = generateExpenseId();
      const parts = id.split('_');

      expect(parts).toHaveLength(3);
      expect(parts[0]).toBe('exp');
      expect(parts[1]).toMatch(/^\d+$/); // timestamp
      expect(parts[2]).toMatch(/^[a-f0-9]{12}$/); // random hex
    });

    test('multiple IDs are unique', () => {
      const ids = new Set();
      for (let i = 0; i < 100; i++) {
        ids.add(generateExpenseId());
      }
      expect(ids.size).toBe(100);
    });
  });

  describe('Expense ID Validation', () => {
    test('isValidExpenseId accepts valid IDs', () => {
      const validId = generateExpenseId();
      expect(isValidExpenseId(validId)).toBe(true);
    });

    test('isValidExpenseId rejects invalid IDs', () => {
      expect(isValidExpenseId('invalid')).toBe(false);
      expect(isValidExpenseId('exp_123')).toBe(false);
      expect(isValidExpenseId('exp_abc_def')).toBe(false);
      expect(isValidExpenseId('123_456_789')).toBe(false);
      expect(isValidExpenseId('')).toBe(false);
    });

    test('isValidExpenseId validates format strictly', () => {
      expect(isValidExpenseId('exp_1234567890_abcdef123456')).toBe(true);
      expect(isValidExpenseId('exp_1234567890_ABCDEF123456')).toBe(false); // uppercase
      expect(isValidExpenseId('exp_1234567890_abcdef12345')).toBe(false); // too short
      expect(isValidExpenseId('exp_1234567890_abcdef1234567')).toBe(false); // too long
    });
  });

  describe('Redis Key Generation', () => {
    test('generateRedisKey creates correct format', () => {
      const expenseId = 'exp_123_abc';
      const key = generateRedisKey(expenseId, 'receipt');

      expect(key).toBe('expense:exp_123_abc:receipt');
    });

    test('generateRedisKey handles different suffixes', () => {
      const expenseId = 'exp_123_abc';

      expect(generateRedisKey(expenseId, 'receipt')).toBe('expense:exp_123_abc:receipt');
      expect(generateRedisKey(expenseId, 'metadata')).toBe('expense:exp_123_abc:metadata');
      expect(generateRedisKey(expenseId, 'custom')).toBe('expense:exp_123_abc:custom');
    });
  });

  describe('Redis Key Parsing', () => {
    test('parseExpenseIdFromKey extracts ID correctly', () => {
      const key = 'expense:exp_123_abc:receipt';
      const expenseId = parseExpenseIdFromKey(key);

      expect(expenseId).toBe('exp_123_abc');
    });

    test('parseExpenseIdFromKey handles different suffixes', () => {
      expect(parseExpenseIdFromKey('expense:exp_123_abc:receipt')).toBe('exp_123_abc');
      expect(parseExpenseIdFromKey('expense:exp_123_abc:metadata')).toBe('exp_123_abc');
      expect(parseExpenseIdFromKey('expense:exp_456_def:custom')).toBe('exp_456_def');
    });

    test('parseExpenseIdFromKey returns null for invalid keys', () => {
      expect(parseExpenseIdFromKey('invalid')).toBeNull();
      expect(parseExpenseIdFromKey('expense:')).toBeNull();
      expect(parseExpenseIdFromKey('other:exp_123:data')).toBeNull();
    });
  });

  describe('Backoff Calculation', () => {
    test('calculateBackoff uses exponential backoff', () => {
      expect(calculateBackoff(0, 100, 3000)).toBe(100); // 100 * 2^0
      expect(calculateBackoff(1, 100, 3000)).toBe(200); // 100 * 2^1
      expect(calculateBackoff(2, 100, 3000)).toBe(400); // 100 * 2^2
      expect(calculateBackoff(3, 100, 3000)).toBe(800); // 100 * 2^3
    });

    test('calculateBackoff respects max delay', () => {
      expect(calculateBackoff(10, 100, 3000)).toBe(3000); // capped at max
      expect(calculateBackoff(20, 100, 3000)).toBe(3000); // capped at max
    });

    test('calculateBackoff with custom base delay', () => {
      expect(calculateBackoff(0, 50, 1000)).toBe(50);
      expect(calculateBackoff(1, 50, 1000)).toBe(100);
      expect(calculateBackoff(2, 50, 1000)).toBe(200);
    });
  });

  describe('Retry Logic', () => {
    test('withRetry succeeds on first attempt', async () => {
      const operation = jest.fn().mockResolvedValue('success');

      const result = await withRetry(operation);

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    test('withRetry retries on failure', async () => {
      const operation = jest
        .fn()
        .mockRejectedValueOnce(new Error('Fail 1'))
        .mockRejectedValueOnce(new Error('Fail 2'))
        .mockResolvedValue('success');

      const result = await withRetry(operation);

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3);
    });

    test('withRetry throws after max attempts', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Always fails'));

      await expect(withRetry(operation, { maxAttempts: 3 })).rejects.toThrow(RedisRetryError);
      expect(operation).toHaveBeenCalledTimes(3);
    });

    test('withRetry calls onRetry callback', async () => {
      const onRetry = jest.fn();
      const operation = jest
        .fn()
        .mockRejectedValueOnce(new Error('Fail'))
        .mockResolvedValue('success');

      await withRetry(operation, { onRetry });

      expect(onRetry).toHaveBeenCalledTimes(1);
      expect(onRetry).toHaveBeenCalledWith(0, expect.any(Error));
    });

    test('RedisRetryError contains correct information', async () => {
      const originalError = new Error('Original error');
      const operation = jest.fn().mockRejectedValue(originalError);

      try {
        await withRetry(operation, { maxAttempts: 3 });
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(RedisRetryError);
        const retryError = error as RedisRetryError;
        expect(retryError.attempts).toBe(3);
        expect(retryError.originalError).toBe(originalError);
        expect(retryError.retryable).toBe(false);
      }
    });
  });

  describe('Metadata Structure', () => {
    test('RedisExpenseMetadata has correct structure', () => {
      const metadata: RedisExpenseMetadata = {
        expenseId: generateExpenseId(),
        userId: 'user-123',
        department: 'Engineering',
        status: 'PROCESSING' as ExpenseStatus,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(metadata.expenseId).toMatch(/^exp_\d+_[a-f0-9]{12}$/);
      expect(metadata.userId).toBe('user-123');
      expect(metadata.department).toBe('Engineering');
      expect(metadata.status).toBe('PROCESSING');
      expect(metadata.createdAt).toBeInstanceOf(Date);
      expect(metadata.updatedAt).toBeInstanceOf(Date);
    });

    test('RedisExpenseMetadata supports optional fields', () => {
      const metadata: RedisExpenseMetadata = {
        expenseId: generateExpenseId(),
        userId: 'user-123',
        department: 'Engineering',
        status: 'COMPLETED' as ExpenseStatus,
        createdAt: new Date(),
        updatedAt: new Date(),
        extractedData: {
          vendor: 'Test Vendor',
          date: '2025-11-21',
          totalAmount: 100,
          tax: 10,
          items: [],
          category: 'Office Supplies',
          confidence: {
            vendor: 0.9,
            date: 0.95,
            amount: 0.98,
          },
        },
      };

      expect(metadata.extractedData).toBeDefined();
      expect(metadata.extractedData?.vendor).toBe('Test Vendor');
    });
  });

  describe('Type Safety', () => {
    test('ExpenseStatus type is constrained', () => {
      const validStatuses: ExpenseStatus[] = ['PROCESSING', 'COMPLETED', 'ERROR'];

      validStatuses.forEach((status) => {
        const metadata: RedisExpenseMetadata = {
          expenseId: generateExpenseId(),
          userId: 'user-123',
          department: 'Engineering',
          status,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        expect(['PROCESSING', 'COMPLETED', 'ERROR']).toContain(metadata.status);
      });
    });
  });
});
