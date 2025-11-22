/**
 * Integration Tests for Redis Storage Layer
 * 
 * These tests require a running Redis instance
 * Run with: npm test -- redis.integration.test.ts
 * 
 * Note: These tests will be skipped if Redis is not available
 */

import {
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
  generateExpenseId,
} from '../lib/redis';
import type { RedisExpenseMetadata } from '../types';

// Skip these tests if SKIP_INTEGRATION_TESTS is set
const describeIfRedis = process.env.SKIP_INTEGRATION_TESTS ? describe.skip : describe;

describeIfRedis('Redis Integration Tests', () => {
  let testExpenseId: string;

  beforeAll(async () => {
    try {
      await getRedisClient();
    } catch (error) {
      console.log('Redis not available, skipping integration tests');
      throw error;
    }
  });

  beforeEach(() => {
    testExpenseId = generateExpenseId();
  });

  afterEach(async () => {
    // Clean up test data
    if (testExpenseId) {
      await deleteExpenseData(testExpenseId);
    }
  });

  afterAll(async () => {
    await disconnectRedis();
  });

  describe('Receipt Image Storage', () => {
    test('stores and retrieves receipt image', async () => {
      const imageBuffer = Buffer.from('fake-image-data');
      const contentType = 'image/jpeg';
      const userId = 'test-user-123';

      const key = await storeReceiptImage(
        testExpenseId,
        imageBuffer,
        contentType,
        userId,
        60 // 60 seconds TTL for test
      );

      expect(key).toBe(`expense:${testExpenseId}:receipt`);

      const retrieved = await getReceiptImage(testExpenseId);

      expect(retrieved).not.toBeNull();
      expect(retrieved!.imageBuffer.toString()).toBe('fake-image-data');
      expect(retrieved!.contentType).toBe(contentType);
      expect(retrieved!.userId).toBe(userId);
      expect(retrieved!.uploadedAt).toBeInstanceOf(Date);
    });

    test('returns null for non-existent receipt', async () => {
      const retrieved = await getReceiptImage('non-existent-id');
      expect(retrieved).toBeNull();
    });

    test('handles binary image data correctly', async () => {
      const binaryData = Buffer.from([0x89, 0x50, 0x4e, 0x47]); // PNG header
      const contentType = 'image/png';
      const userId = 'test-user';

      await storeReceiptImage(testExpenseId, binaryData, contentType, userId, 60);

      const retrieved = await getReceiptImage(testExpenseId);

      expect(retrieved).not.toBeNull();
      expect(retrieved!.imageBuffer).toEqual(binaryData);
    });
  });

  describe('Expense Metadata Storage', () => {
    test('stores and retrieves expense metadata', async () => {
      const metadata: RedisExpenseMetadata = {
        expenseId: testExpenseId,
        userId: 'test-user-123',
        department: 'Engineering',
        status: 'PROCESSING',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const key = await storeExpenseMetadata(metadata, 60);

      expect(key).toBe(`expense:${testExpenseId}:metadata`);

      const retrieved = await getExpenseMetadata(testExpenseId);

      expect(retrieved).not.toBeNull();
      expect(retrieved!.expenseId).toBe(testExpenseId);
      expect(retrieved!.userId).toBe('test-user-123');
      expect(retrieved!.department).toBe('Engineering');
      expect(retrieved!.status).toBe('PROCESSING');
      expect(retrieved!.createdAt).toBeInstanceOf(Date);
      expect(retrieved!.updatedAt).toBeInstanceOf(Date);
    });

    test('updates expense metadata', async () => {
      const metadata: RedisExpenseMetadata = {
        expenseId: testExpenseId,
        userId: 'test-user',
        department: 'Engineering',
        status: 'PROCESSING',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await storeExpenseMetadata(metadata, 60);

      const updated = await updateExpenseMetadata(testExpenseId, {
        status: 'COMPLETED',
      });

      expect(updated).not.toBeNull();
      expect(updated!.status).toBe('COMPLETED');
      expect(updated!.updatedAt.getTime()).toBeGreaterThan(metadata.updatedAt.getTime());
    });

    test('returns null when updating non-existent metadata', async () => {
      const updated = await updateExpenseMetadata('non-existent-id', {
        status: 'COMPLETED',
      });

      expect(updated).toBeNull();
    });
  });

  describe('Expense Existence Check', () => {
    test('expenseExists returns true for existing expense', async () => {
      const metadata: RedisExpenseMetadata = {
        expenseId: testExpenseId,
        userId: 'test-user',
        department: 'Engineering',
        status: 'PROCESSING',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await storeExpenseMetadata(metadata, 60);

      const exists = await expenseExists(testExpenseId);
      expect(exists).toBe(true);
    });

    test('expenseExists returns false for non-existent expense', async () => {
      const exists = await expenseExists('non-existent-id');
      expect(exists).toBe(false);
    });
  });

  describe('Expense Deletion', () => {
    test('deletes both receipt and metadata', async () => {
      // Store both receipt and metadata
      const imageBuffer = Buffer.from('test-image');
      await storeReceiptImage(testExpenseId, imageBuffer, 'image/jpeg', 'user', 60);

      const metadata: RedisExpenseMetadata = {
        expenseId: testExpenseId,
        userId: 'test-user',
        department: 'Engineering',
        status: 'PROCESSING',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await storeExpenseMetadata(metadata, 60);

      // Delete
      const deleted = await deleteExpenseData(testExpenseId);
      expect(deleted).toBe(2); // Both keys deleted

      // Verify deletion
      const receipt = await getReceiptImage(testExpenseId);
      const meta = await getExpenseMetadata(testExpenseId);

      expect(receipt).toBeNull();
      expect(meta).toBeNull();
    });
  });

  describe('TTL Management', () => {
    test('getExpenseTTL returns correct TTL', async () => {
      const metadata: RedisExpenseMetadata = {
        expenseId: testExpenseId,
        userId: 'test-user',
        department: 'Engineering',
        status: 'PROCESSING',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await storeExpenseMetadata(metadata, 60); // 60 seconds

      const ttl = await getExpenseTTL(testExpenseId);

      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(60);
    });

    test('getExpenseTTL returns -2 for non-existent key', async () => {
      const ttl = await getExpenseTTL('non-existent-id');
      expect(ttl).toBe(-2);
    });
  });

  describe('Complex Data Structures', () => {
    test('stores and retrieves metadata with extracted data', async () => {
      const metadata: RedisExpenseMetadata = {
        expenseId: testExpenseId,
        userId: 'test-user',
        department: 'Engineering',
        status: 'COMPLETED',
        createdAt: new Date(),
        updatedAt: new Date(),
        extractedData: {
          vendor: 'Test Vendor',
          date: '2025-11-21',
          totalAmount: 150.50,
          tax: 15.05,
          items: [
            {
              description: 'Item 1',
              quantity: 2,
              unitPrice: 50,
              totalPrice: 100,
            },
          ],
          category: 'Office Supplies',
          confidence: {
            vendor: 0.95,
            date: 0.98,
            amount: 0.99,
          },
        },
      };

      await storeExpenseMetadata(metadata, 60);

      const retrieved = await getExpenseMetadata(testExpenseId);

      expect(retrieved).not.toBeNull();
      expect(retrieved!.extractedData).toBeDefined();
      expect(retrieved!.extractedData!.vendor).toBe('Test Vendor');
      expect(retrieved!.extractedData!.totalAmount).toBe(150.50);
      expect(retrieved!.extractedData!.items).toHaveLength(1);
      expect(retrieved!.extractedData!.items[0].description).toBe('Item 1');
    });
  });
});
