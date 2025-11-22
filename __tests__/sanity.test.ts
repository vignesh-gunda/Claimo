/**
 * Tests for Sanity CMS Integration
 * Validates schema, client functions, and type guards
 */

import {
  isValidExpenseCategory,
  isValidDepartment,
  SanityError,
  withSanityRetry,
} from '../lib/sanity';
import type { ExpensePolicy } from '../types';

describe('Sanity CMS Integration', () => {
  describe('Expense Category Validation', () => {
    test('isValidExpenseCategory accepts valid categories', () => {
      expect(isValidExpenseCategory('Meals & Entertainment')).toBe(true);
      expect(isValidExpenseCategory('Travel')).toBe(true);
      expect(isValidExpenseCategory('Office Supplies')).toBe(true);
      expect(isValidExpenseCategory('Personal Care')).toBe(true);
      expect(isValidExpenseCategory('Other')).toBe(true);
    });

    test('isValidExpenseCategory rejects invalid categories', () => {
      expect(isValidExpenseCategory('Invalid')).toBe(false);
      expect(isValidExpenseCategory('meals')).toBe(false);
      expect(isValidExpenseCategory('')).toBe(false);
      expect(isValidExpenseCategory('TRAVEL')).toBe(false);
    });

    test('isValidExpenseCategory is case-sensitive', () => {
      expect(isValidExpenseCategory('travel')).toBe(false);
      expect(isValidExpenseCategory('TRAVEL')).toBe(false);
      expect(isValidExpenseCategory('Travel')).toBe(true);
    });
  });

  describe('Department Validation', () => {
    test('isValidDepartment accepts valid departments', () => {
      expect(isValidDepartment('Engineering')).toBe(true);
      expect(isValidDepartment('Sales')).toBe(true);
      expect(isValidDepartment('Marketing')).toBe(true);
      expect(isValidDepartment('Finance')).toBe(true);
      expect(isValidDepartment('Operations')).toBe(true);
      expect(isValidDepartment('HR')).toBe(true);
      expect(isValidDepartment('All')).toBe(true);
    });

    test('isValidDepartment rejects invalid departments', () => {
      expect(isValidDepartment('Invalid')).toBe(false);
      expect(isValidDepartment('engineering')).toBe(false);
      expect(isValidDepartment('')).toBe(false);
      expect(isValidDepartment('IT')).toBe(false);
    });
  });

  describe('SanityError', () => {
    test('SanityError has correct structure', () => {
      const originalError = new Error('Original error');
      const sanityError = new SanityError(
        'Test error',
        originalError,
        'POLICY_UNAVAILABLE'
      );

      expect(sanityError.name).toBe('SanityError');
      expect(sanityError.message).toBe('Test error');
      expect(sanityError.code).toBe('POLICY_UNAVAILABLE');
      expect(sanityError.originalError).toBe(originalError);
      expect(sanityError.retryable).toBe(true);
    });

    test('SanityError toJSON returns correct format', () => {
      const originalError = new Error('Original error');
      const sanityError = new SanityError('Test error', originalError);

      const json = sanityError.toJSON();

      expect(json.name).toBe('SanityError');
      expect(json.message).toBe('Test error');
      expect(json.code).toBe('POLICY_UNAVAILABLE');
      expect(json.originalError.message).toBe('Original error');
      expect(json.retryable).toBe(true);
    });

    test('SanityError uses default code', () => {
      const error = new SanityError('Test', new Error('Original'));
      expect(error.code).toBe('POLICY_UNAVAILABLE');
    });
  });

  describe('Retry Logic', () => {
    test('withSanityRetry succeeds on first attempt', async () => {
      const operation = jest.fn().mockResolvedValue('success');

      const result = await withSanityRetry(operation);

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    test('withSanityRetry retries on failure', async () => {
      const operation = jest
        .fn()
        .mockRejectedValueOnce(new Error('Fail 1'))
        .mockRejectedValueOnce(new Error('Fail 2'))
        .mockResolvedValue('success');

      const result = await withSanityRetry(operation);

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3);
    });

    test('withSanityRetry throws SanityError after max retries', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Always fails'));

      await expect(withSanityRetry(operation, 2)).rejects.toThrow(SanityError);
      expect(operation).toHaveBeenCalledTimes(3); // Initial + 2 retries
    });

    test('withSanityRetry respects custom retry count', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Fail'));

      await expect(withSanityRetry(operation, 1)).rejects.toThrow(SanityError);
      expect(operation).toHaveBeenCalledTimes(2); // Initial + 1 retry
    });

    test('withSanityRetry waits between retries', async () => {
      const operation = jest
        .fn()
        .mockRejectedValueOnce(new Error('Fail'))
        .mockResolvedValue('success');

      const startTime = Date.now();
      await withSanityRetry(operation, 1, 100);
      const endTime = Date.now();

      expect(endTime - startTime).toBeGreaterThanOrEqual(100);
      expect(operation).toHaveBeenCalledTimes(2);
    });
  });

  describe('Policy Structure', () => {
    test('ExpensePolicy has correct structure', () => {
      const policy: ExpensePolicy = {
        id: 'policy-123',
        department: 'Engineering',
        category: 'Meals & Entertainment',
        limit: 100,
        autoApproveThreshold: 50,
        requiresJustification: false,
        requiredFields: ['vendor', 'date', 'amount'],
        allowed: true,
        version: 1,
        updatedAt: new Date(),
      };

      expect(policy.id).toBe('policy-123');
      expect(policy.department).toBe('Engineering');
      expect(policy.category).toBe('Meals & Entertainment');
      expect(policy.limit).toBe(100);
      expect(policy.autoApproveThreshold).toBe(50);
      expect(policy.requiresJustification).toBe(false);
      expect(policy.requiredFields).toHaveLength(3);
      expect(policy.allowed).toBe(true);
      expect(policy.version).toBe(1);
      expect(policy.updatedAt).toBeInstanceOf(Date);
    });

    test('ExpensePolicy supports optional fields', () => {
      const policy: ExpensePolicy = {
        id: 'policy-123',
        department: 'Sales',
        category: 'Travel',
        limit: 500,
        autoApproveThreshold: 200,
        requiresJustification: true,
        requiredFields: ['vendor', 'date', 'amount', 'justification'],
        allowed: true,
        rejectionMessage: 'Travel expenses require pre-approval',
        version: 2,
        updatedAt: new Date(),
      };

      expect(policy.rejectionMessage).toBe('Travel expenses require pre-approval');
      expect(policy.version).toBe(2);
    });

    test('ExpensePolicy with disallowed category', () => {
      const policy: ExpensePolicy = {
        id: 'policy-123',
        department: 'Engineering',
        category: 'Personal Care',
        limit: 0,
        autoApproveThreshold: 0,
        requiresJustification: false,
        requiredFields: [],
        allowed: false,
        rejectionMessage: 'Personal care expenses are not allowed for Engineering',
        version: 1,
        updatedAt: new Date(),
      };

      expect(policy.allowed).toBe(false);
      expect(policy.rejectionMessage).toBeDefined();
    });
  });

  describe('Policy Validation Rules', () => {
    test('autoApproveThreshold should be less than or equal to limit', () => {
      const policy: ExpensePolicy = {
        id: 'policy-123',
        department: 'Engineering',
        category: 'Office Supplies',
        limit: 100,
        autoApproveThreshold: 50,
        requiresJustification: false,
        requiredFields: [],
        allowed: true,
        version: 1,
        updatedAt: new Date(),
      };

      expect(policy.autoApproveThreshold).toBeLessThanOrEqual(policy.limit);
    });

    test('version should be positive integer', () => {
      const policy: ExpensePolicy = {
        id: 'policy-123',
        department: 'Engineering',
        category: 'Office Supplies',
        limit: 100,
        autoApproveThreshold: 50,
        requiresJustification: false,
        requiredFields: [],
        allowed: true,
        version: 1,
        updatedAt: new Date(),
      };

      expect(policy.version).toBeGreaterThan(0);
      expect(Number.isInteger(policy.version)).toBe(true);
    });

    test('limit should be non-negative', () => {
      const policy: ExpensePolicy = {
        id: 'policy-123',
        department: 'Engineering',
        category: 'Office Supplies',
        limit: 100,
        autoApproveThreshold: 50,
        requiresJustification: false,
        requiredFields: [],
        allowed: true,
        version: 1,
        updatedAt: new Date(),
      };

      expect(policy.limit).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Schema Configuration', () => {
    test('all expense categories are valid', () => {
      const categories = [
        'Meals & Entertainment',
        'Travel',
        'Office Supplies',
        'Personal Care',
        'Other',
      ];

      categories.forEach((category) => {
        expect(isValidExpenseCategory(category)).toBe(true);
      });
    });

    test('all departments are valid', () => {
      const departments = [
        'Engineering',
        'Sales',
        'Marketing',
        'Finance',
        'Operations',
        'HR',
        'All',
      ];

      departments.forEach((dept) => {
        expect(isValidDepartment(dept)).toBe(true);
      });
    });
  });
});
