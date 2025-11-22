/**
 * Unit tests for Policy Validation Engine
 */

import {
  validateExpenseAgainstPolicy,
  checkAmountLimit,
  isWithinAutoApproveThreshold,
  checkRequiredFields,
  isCategoryAllowed,
  calculateOverage,
  formatValidationResult,
  getViolationSummary,
} from '@/lib/policy';
import { ExpensePolicy, ExtractedReceiptData, ExpenseCategory } from '@/types';

describe('Policy Validation Engine', () => {
  // Sample policy for testing
  const samplePolicy: ExpensePolicy = {
    id: 'policy-001',
    department: 'Engineering',
    category: 'Meals & Entertainment' as ExpenseCategory,
    limit: 100,
    autoApproveThreshold: 50,
    requiresJustification: false,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    updatedAt: new Date('2024-01-01'),
  };

  // Sample expense data
  const sampleExpense: ExtractedReceiptData = {
    vendor: 'Restaurant ABC',
    date: '2024-01-15',
    totalAmount: 45.00,
    tax: 5.00,
    items: [],
    category: 'Meals & Entertainment' as ExpenseCategory,
    confidence: {
      vendor: 0.95,
      date: 0.98,
      amount: 0.99,
    },
  };

  describe('checkAmountLimit', () => {
    it('should return null when amount is within limit', () => {
      const result = checkAmountLimit(50, samplePolicy);
      expect(result).toBeNull();
    });

    it('should return violation when amount exceeds limit', () => {
      const result = checkAmountLimit(150, samplePolicy);
      expect(result).not.toBeNull();
      expect(result?.type).toBe('AMOUNT_EXCEEDED');
      expect(result?.overage).toBe(50);
    });

    it('should calculate correct overage', () => {
      const result = checkAmountLimit(125.50, samplePolicy);
      expect(result?.overage).toBe(25.50);
    });

    it('should return null when amount equals limit', () => {
      const result = checkAmountLimit(100, samplePolicy);
      expect(result).toBeNull();
    });
  });

  describe('isWithinAutoApproveThreshold', () => {
    it('should return true when amount is below threshold', () => {
      expect(isWithinAutoApproveThreshold(30, samplePolicy)).toBe(true);
    });

    it('should return true when amount equals threshold', () => {
      expect(isWithinAutoApproveThreshold(50, samplePolicy)).toBe(true);
    });

    it('should return false when amount exceeds threshold', () => {
      expect(isWithinAutoApproveThreshold(75, samplePolicy)).toBe(false);
    });
  });

  describe('checkRequiredFields', () => {
    it('should return no violations when all fields present', () => {
      const violations = checkRequiredFields(
        ['vendor', 'date', 'totalAmount'],
        sampleExpense
      );
      expect(violations).toHaveLength(0);
    });

    it('should return violation for missing field', () => {
      const incompleteExpense = { ...sampleExpense, vendor: '' };
      const violations = checkRequiredFields(
        ['vendor', 'date', 'totalAmount'],
        incompleteExpense
      );
      expect(violations).toHaveLength(1);
      expect(violations[0].type).toBe('MISSING_REQUIRED_FIELD');
      expect(violations[0].message).toContain('vendor');
    });

    it('should check provided fields', () => {
      const violations = checkRequiredFields(
        ['justification'],
        sampleExpense,
        { justification: 'Client meeting' }
      );
      expect(violations).toHaveLength(0);
    });

    it('should return violations for multiple missing fields', () => {
      const incompleteExpense = { ...sampleExpense, vendor: '', date: '' };
      const violations = checkRequiredFields(
        ['vendor', 'date'],
        incompleteExpense
      );
      expect(violations).toHaveLength(2);
    });
  });

  describe('isCategoryAllowed', () => {
    it('should return true when category is allowed', () => {
      expect(isCategoryAllowed(samplePolicy)).toBe(true);
    });

    it('should return false when category is not allowed', () => {
      const disallowedPolicy = { ...samplePolicy, allowed: false };
      expect(isCategoryAllowed(disallowedPolicy)).toBe(false);
    });
  });

  describe('calculateOverage', () => {
    it('should return 0 when amount is within limit', () => {
      expect(calculateOverage(50, 100)).toBe(0);
    });

    it('should return correct overage when amount exceeds limit', () => {
      expect(calculateOverage(150, 100)).toBe(50);
    });

    it('should return 0 when amount equals limit', () => {
      expect(calculateOverage(100, 100)).toBe(0);
    });
  });

  describe('validateExpenseAgainstPolicy', () => {
    it('should pass validation for compliant expense', () => {
      const result = validateExpenseAgainstPolicy(sampleExpense, samplePolicy);
      expect(result.isValid).toBe(true);
      expect(result.violations).toHaveLength(0);
    });

    it('should fail validation for amount exceeding limit', () => {
      const overLimitExpense = { ...sampleExpense, totalAmount: 150 };
      const result = validateExpenseAgainstPolicy(overLimitExpense, samplePolicy);
      expect(result.isValid).toBe(false);
      expect(result.violations).toHaveLength(1);
      expect(result.violations[0].type).toBe('AMOUNT_EXCEEDED');
    });

    it('should fail validation for disallowed category', () => {
      const disallowedPolicy = {
        ...samplePolicy,
        allowed: false,
        rejectionMessage: 'Personal care expenses not allowed',
      };
      const result = validateExpenseAgainstPolicy(sampleExpense, disallowedPolicy);
      expect(result.isValid).toBe(false);
      expect(result.violations).toHaveLength(1);
      expect(result.violations[0].type).toBe('CATEGORY_NOT_ALLOWED');
    });

    it('should fail validation for missing required fields', () => {
      const incompleteExpense = { ...sampleExpense, vendor: '' };
      const result = validateExpenseAgainstPolicy(incompleteExpense, samplePolicy);
      expect(result.isValid).toBe(false);
      expect(result.violations.some(v => v.type === 'MISSING_REQUIRED_FIELD')).toBe(true);
    });

    it('should include policy citations', () => {
      const overLimitExpense = { ...sampleExpense, totalAmount: 150 };
      const result = validateExpenseAgainstPolicy(overLimitExpense, samplePolicy);
      expect(result.policyCitations.length).toBeGreaterThan(0);
      expect(result.policyCitations[0]).toContain('policy-001');
    });

    it('should include required fields list', () => {
      const result = validateExpenseAgainstPolicy(sampleExpense, samplePolicy);
      expect(result.requiredFields).toEqual(['vendor', 'date', 'totalAmount']);
    });
  });

  describe('formatValidationResult', () => {
    it('should format valid result', () => {
      const result = validateExpenseAgainstPolicy(sampleExpense, samplePolicy);
      const formatted = formatValidationResult(result);
      expect(formatted).toContain('complies with all policy requirements');
    });

    it('should format result with violations', () => {
      const overLimitExpense = { ...sampleExpense, totalAmount: 150 };
      const result = validateExpenseAgainstPolicy(overLimitExpense, samplePolicy);
      const formatted = formatValidationResult(result);
      expect(formatted).toContain('Policy Violations');
      expect(formatted).toContain('Overage');
      expect(formatted).toContain('Policy Citations');
    });

    it('should include required fields in formatted output', () => {
      const incompleteExpense = { ...sampleExpense, vendor: '' };
      const result = validateExpenseAgainstPolicy(incompleteExpense, samplePolicy);
      const formatted = formatValidationResult(result);
      expect(formatted).toContain('Required Fields');
    });
  });

  describe('getViolationSummary', () => {
    it('should return "No violations" for empty array', () => {
      expect(getViolationSummary([])).toBe('No violations');
    });

    it('should summarize amount violations', () => {
      const overLimitExpense = { ...sampleExpense, totalAmount: 150 };
      const result = validateExpenseAgainstPolicy(overLimitExpense, samplePolicy);
      const summary = getViolationSummary(result.violations);
      expect(summary).toContain('amount violation');
    });

    it('should summarize category violations', () => {
      const disallowedPolicy = { ...samplePolicy, allowed: false };
      const result = validateExpenseAgainstPolicy(sampleExpense, disallowedPolicy);
      const summary = getViolationSummary(result.violations);
      expect(summary).toContain('category violation');
    });

    it('should summarize missing field violations', () => {
      const incompleteExpense = { ...sampleExpense, vendor: '' };
      const result = validateExpenseAgainstPolicy(incompleteExpense, samplePolicy);
      const summary = getViolationSummary(result.violations);
      expect(summary).toContain('missing field');
    });
  });
});
