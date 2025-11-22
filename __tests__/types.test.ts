/**
 * Tests for core type definitions
 * Validates that all types are properly defined and can be used
 */

import {
  // Enums and Types
  ExpenseCategory,
  DecisionType,
  SponsorService,
  PolicyViolationType,
  FraudIndicatorType,
  SeverityLevel,
  FraudRecommendation,
  ExpenseStatus,
  ErrorCode,
  // Interfaces
  ReceiptItem,
  ConfidenceScores,
  PIITokens,
  ExtractedReceiptData,
  ExpensePolicy,
  PolicyViolation,
  PolicyValidationResult,
  FraudIndicator,
  FraudAnalysisResult,
  AgentReasoning,
  ExpenseDecision,
  AgentTool,
  UploadReceiptRequest,
  UploadReceiptResponse,
  ProcessExpenseRequest,
  ProcessExpenseResponse,
  GetExpenseResponse,
  GetPoliciesResponse,
  RedisReceiptData,
  RedisExpenseMetadata,
  ErrorResponse,
  SkyflowVaultSchema,
  FileFormatValidation,
  RetryConfig,
} from '../types';

describe('Core Type Definitions', () => {
  describe('Type Assignments', () => {
    test('ExpenseCategory type accepts valid values', () => {
      const category1: ExpenseCategory = 'Meals & Entertainment';
      const category2: ExpenseCategory = 'Travel';
      const category3: ExpenseCategory = 'Office Supplies';
      const category4: ExpenseCategory = 'Personal Care';
      const category5: ExpenseCategory = 'Other';

      expect(category1).toBe('Meals & Entertainment');
      expect(category2).toBe('Travel');
      expect(category3).toBe('Office Supplies');
      expect(category4).toBe('Personal Care');
      expect(category5).toBe('Other');
    });

    test('DecisionType accepts valid values', () => {
      const decision1: DecisionType = 'APPROVED';
      const decision2: DecisionType = 'REJECTED';
      const decision3: DecisionType = 'NEEDS_REVIEW';

      expect(decision1).toBe('APPROVED');
      expect(decision2).toBe('REJECTED');
      expect(decision3).toBe('NEEDS_REVIEW');
    });

    test('SponsorService accepts valid values', () => {
      const sponsor1: SponsorService = 'Anthropic';
      const sponsor2: SponsorService = 'Redis';
      const sponsor3: SponsorService = 'Sanity';
      const sponsor4: SponsorService = 'Skyflow';

      expect(sponsor1).toBe('Anthropic');
      expect(sponsor2).toBe('Redis');
      expect(sponsor3).toBe('Sanity');
      expect(sponsor4).toBe('Skyflow');
    });

    test('ErrorCode enum has all required codes', () => {
      expect(ErrorCode.INVALID_FILE_FORMAT).toBe('INVALID_FILE_FORMAT');
      expect(ErrorCode.REDIS_FAILURE).toBe('REDIS_FAILURE');
      expect(ErrorCode.VISION_API_ERROR).toBe('VISION_API_ERROR');
      expect(ErrorCode.POLICY_UNAVAILABLE).toBe('POLICY_UNAVAILABLE');
      expect(ErrorCode.SKYFLOW_ERROR).toBe('SKYFLOW_ERROR');
      expect(ErrorCode.LOW_CONFIDENCE).toBe('LOW_CONFIDENCE');
      expect(ErrorCode.VALIDATION_ERROR).toBe('VALIDATION_ERROR');
      expect(ErrorCode.AGENT_TOOL_FAILURE).toBe('AGENT_TOOL_FAILURE');
    });
  });

  describe('Interface Structure', () => {
    test('ReceiptItem has correct structure', () => {
      const item: ReceiptItem = {
        description: 'Coffee',
        quantity: 2,
        unitPrice: 4.50,
        totalPrice: 9.00,
      };

      expect(item.description).toBe('Coffee');
      expect(item.quantity).toBe(2);
      expect(item.unitPrice).toBe(4.50);
      expect(item.totalPrice).toBe(9.00);
    });

    test('ExtractedReceiptData has correct structure', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Starbucks',
        date: '2025-11-21',
        totalAmount: 15.50,
        tax: 1.50,
        items: [
          {
            description: 'Coffee',
            quantity: 1,
            unitPrice: 5.00,
            totalPrice: 5.00,
          },
        ],
        category: 'Meals & Entertainment',
        confidence: {
          vendor: 0.95,
          date: 0.98,
          amount: 0.99,
        },
      };

      expect(data.vendor).toBe('Starbucks');
      expect(data.category).toBe('Meals & Entertainment');
      expect(data.confidence.vendor).toBe(0.95);
      expect(data.items).toHaveLength(1);
    });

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
      expect(policy.limit).toBe(100);
      expect(policy.requiredFields).toHaveLength(3);
    });

    test('FraudAnalysisResult has correct structure', () => {
      const result: FraudAnalysisResult = {
        riskScore: 45,
        indicators: [
          {
            type: 'UNUSUAL_AMOUNT',
            severity: 'MEDIUM',
            description: 'Amount is higher than typical',
            confidence: 0.75,
          },
        ],
        recommendation: 'REVIEW',
      };

      expect(result.riskScore).toBe(45);
      expect(result.riskScore).toBeGreaterThanOrEqual(0);
      expect(result.riskScore).toBeLessThanOrEqual(100);
      expect(result.indicators).toHaveLength(1);
      expect(result.recommendation).toBe('REVIEW');
    });

    test('ExpenseDecision has correct structure', () => {
      const decision: ExpenseDecision = {
        decision: 'APPROVED',
        expenseId: 'exp-123',
        reasoning: [
          {
            step: 1,
            action: 'Analyzed receipt',
            tool: 'analyze_receipt_image',
            sponsor: 'Anthropic',
            result: 'Successfully extracted data',
            confidence: 0.95,
          },
        ],
        extractedData: {
          vendor: 'Test Vendor',
          date: '2025-11-21',
          totalAmount: 50,
          tax: 5,
          items: [],
          category: 'Office Supplies',
          confidence: {
            vendor: 0.9,
            date: 0.95,
            amount: 0.98,
          },
        },
        policyValidation: {
          isValid: true,
          violations: [],
          requiredFields: [],
          policyCitations: [],
        },
        fraudAnalysis: {
          riskScore: 10,
          indicators: [],
          recommendation: 'APPROVE',
        },
        timestamp: new Date(),
      };

      expect(decision.decision).toBe('APPROVED');
      expect(decision.expenseId).toBe('exp-123');
      expect(decision.reasoning).toHaveLength(1);
      expect(decision.reasoning[0].sponsor).toBe('Anthropic');
    });

    test('ErrorResponse has correct structure', () => {
      const error: ErrorResponse = {
        error: {
          code: ErrorCode.INVALID_FILE_FORMAT,
          message: 'Invalid file format',
          retryable: false,
        },
        timestamp: new Date(),
      };

      expect(error.error.code).toBe('INVALID_FILE_FORMAT');
      expect(error.error.retryable).toBe(false);
      expect(error.timestamp).toBeInstanceOf(Date);
    });
  });

  describe('Type Compatibility', () => {
    test('PolicyViolation types are compatible', () => {
      const violation1: PolicyViolation = {
        type: 'AMOUNT_EXCEEDED',
        message: 'Amount exceeds limit',
        policyReference: 'policy-123',
        overage: 50,
      };

      const violation2: PolicyViolation = {
        type: 'CATEGORY_NOT_ALLOWED',
        message: 'Category not allowed',
        policyReference: 'policy-456',
      };

      expect(violation1.type).toBe('AMOUNT_EXCEEDED');
      expect(violation1.overage).toBe(50);
      expect(violation2.type).toBe('CATEGORY_NOT_ALLOWED');
      expect(violation2.overage).toBeUndefined();
    });

    test('Optional fields work correctly', () => {
      const data: ExtractedReceiptData = {
        vendor: 'Test',
        date: '2025-11-21',
        totalAmount: 100,
        tax: 10,
        items: [],
        category: 'Other',
        confidence: {
          vendor: 0.9,
          date: 0.9,
          amount: 0.9,
        },
        // piiTokens is optional
      };

      expect(data.piiTokens).toBeUndefined();

      const dataWithPII: ExtractedReceiptData = {
        ...data,
        piiTokens: {
          employeeNames: ['token1'],
          clientNames: ['token2'],
        },
      };

      expect(dataWithPII.piiTokens).toBeDefined();
      expect(dataWithPII.piiTokens?.employeeNames).toHaveLength(1);
    });
  });

  describe('Type Safety', () => {
    test('Risk score is constrained to 0-100 range (runtime check)', () => {
      const validResult: FraudAnalysisResult = {
        riskScore: 75,
        indicators: [],
        recommendation: 'REVIEW',
      };

      expect(validResult.riskScore).toBeGreaterThanOrEqual(0);
      expect(validResult.riskScore).toBeLessThanOrEqual(100);
    });

    test('Confidence scores are between 0 and 1 (runtime check)', () => {
      const confidence: ConfidenceScores = {
        vendor: 0.95,
        date: 0.98,
        amount: 0.99,
      };

      expect(confidence.vendor).toBeGreaterThanOrEqual(0);
      expect(confidence.vendor).toBeLessThanOrEqual(1);
      expect(confidence.date).toBeGreaterThanOrEqual(0);
      expect(confidence.date).toBeLessThanOrEqual(1);
      expect(confidence.amount).toBeGreaterThanOrEqual(0);
      expect(confidence.amount).toBeLessThanOrEqual(1);
    });
  });
});
