/**
 * Unit tests for Skyflow PII vaulting
 */

import { detectPII, replacePIIWithTokens, validateNoPII } from '@/lib/skyflow/pii-detector';
import { ExtractedReceiptData, ExpenseCategory } from '@/types';

describe('Skyflow PII Detection', () => {
  describe('detectPII', () => {
    it('should detect employee names in vendor field', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Restaurant ABC - Server: John Doe',
        date: '2024-01-15',
        totalAmount: 50.00,
        tax: 5.00,
        items: [],
        category: 'Meals & Entertainment' as ExpenseCategory,
        confidence: {
          vendor: 0.95,
          date: 0.98,
          amount: 0.99,
        },
      };

      const result = detectPII(data);

      expect(result.hasPII).toBe(true);
      expect(result.piiFields.employeeNames).toContain('John Doe');
      expect(result.fieldsToVault).toHaveProperty('employeeName_0', 'John Doe');
    });

    it('should detect client names in vendor field', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Consulting Services - Client: ABC Corp',
        date: '2024-01-15',
        totalAmount: 500.00,
        tax: 50.00,
        items: [],
        category: 'Other' as ExpenseCategory,
        confidence: {
          vendor: 0.95,
          date: 0.98,
          amount: 0.99,
        },
      };

      const result = detectPII(data);

      expect(result.hasPII).toBe(true);
      expect(result.piiFields.clientNames).toContain('ABC Corp');
      expect(result.fieldsToVault).toHaveProperty('clientName_0', 'ABC Corp');
    });

    it('should detect credit card numbers', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Store XYZ',
        date: '2024-01-15',
        totalAmount: 100.00,
        tax: 10.00,
        items: [
          {
            description: 'Payment - Card ending in 1234',
            quantity: 1,
            unitPrice: 100.00,
            totalPrice: 100.00,
          },
        ],
        category: 'Office Supplies' as ExpenseCategory,
        confidence: {
          vendor: 0.95,
          date: 0.98,
          amount: 0.99,
        },
      };

      const result = detectPII(data);

      expect(result.hasPII).toBe(true);
      expect(result.piiFields.creditCardNumbers).toContain('****1234');
      expect(result.fieldsToVault).toHaveProperty('creditCard_0', '****1234');
    });

    it('should return no PII when none is present', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Generic Store',
        date: '2024-01-15',
        totalAmount: 50.00,
        tax: 5.00,
        items: [],
        category: 'Office Supplies' as ExpenseCategory,
        confidence: {
          vendor: 0.95,
          date: 0.98,
          amount: 0.99,
        },
      };

      const result = detectPII(data);

      expect(result.hasPII).toBe(false);
      expect(result.piiFields).toEqual({});
      expect(result.fieldsToVault).toEqual({});
    });
  });

  describe('replacePIIWithTokens', () => {
    it('should replace PII with tokens', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Restaurant ABC',
        date: '2024-01-15',
        totalAmount: 50.00,
        tax: 5.00,
        items: [],
        category: 'Meals & Entertainment' as ExpenseCategory,
        confidence: {
          vendor: 0.95,
          date: 0.98,
          amount: 0.99,
        },
      };

      const tokens = {
        employeeName_0: 'token_abc123',
        clientName_0: 'token_def456',
        creditCard_0: 'token_ghi789',
      };

      const result = replacePIIWithTokens(data, tokens);

      expect(result.piiTokens).toBeDefined();
      expect(result.piiTokens?.employeeNames).toContain('token_abc123');
      expect(result.piiTokens?.clientNames).toContain('token_def456');
      expect(result.piiTokens?.creditCardNumbers).toContain('token_ghi789');
    });
  });

  describe('validateNoPII', () => {
    it('should return true when no PII is present', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Generic Store',
        date: '2024-01-15',
        totalAmount: 50.00,
        tax: 5.00,
        items: [],
        category: 'Office Supplies' as ExpenseCategory,
        confidence: {
          vendor: 0.95,
          date: 0.98,
          amount: 0.99,
        },
      };

      expect(validateNoPII(data)).toBe(true);
    });

    it('should return false when PII is present', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Restaurant - Server: John Doe',
        date: '2024-01-15',
        totalAmount: 50.00,
        tax: 5.00,
        items: [],
        category: 'Meals & Entertainment' as ExpenseCategory,
        confidence: {
          vendor: 0.95,
          date: 0.98,
          amount: 0.99,
        },
      };

      expect(validateNoPII(data)).toBe(false);
    });
  });
});
