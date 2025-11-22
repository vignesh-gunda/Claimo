/**
 * Unit tests for Fraud Detection Engine
 */

import {
  analyzeExpenseForFraud,
  detectFutureDate,
  detectUnusualAmount,
  calculateRiskScore,
  determineRecommendation,
  formatFraudAnalysis,
  getFraudIndicatorSummary,
} from '@/lib/fraud';
import { ExpensePolicy, ExtractedReceiptData, ExpenseCategory, FraudIndicator } from '@/types';

describe('Fraud Detection Engine', () => {
  const samplePolicy: ExpensePolicy = {
    id: 'policy-001',
    department: 'Engineering',
    category: 'Meals & Entertainment' as ExpenseCategory,
    limit: 100,
    autoApproveThreshold: 50,
    requiresJustification: false,
    requiredFields: [],
    allowed: true,
    version: 1,
    updatedAt: new Date(),
  };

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

  describe('detectFutureDate', () => {
    it('should return null for past dates', () => {
      const pastDate = '2020-01-01';
      const result = detectFutureDate(pastDate);
      expect(result).toBeNull();
    });

    it('should return null for today', () => {
      const today = new Date().toISOString().split('T')[0];
      const result = detectFutureDate(today);
      expect(result).toBeNull();
    });

    it('should detect future dates', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const futureDateString = futureDate.toISOString().split('T')[0];
      
      const result = detectFutureDate(futureDateString);
      expect(result).not.toBeNull();
      expect(result?.type).toBe('FUTURE_DATE');
      expect(result?.confidence).toBe(1.0);
    });

    it('should assign LOW severity for dates 1-7 days in future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 3);
      const futureDateString = futureDate.toISOString().split('T')[0];
      
      const result = detectFutureDate(futureDateString);
      expect(result?.severity).toBe('LOW');
    });

    it('should assign MEDIUM severity for dates 8-30 days in future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 15);
      const futureDateString = futureDate.toISOString().split('T')[0];
      
      const result = detectFutureDate(futureDateString);
      expect(result?.severity).toBe('MEDIUM');
    });

    it('should assign HIGH severity for dates >30 days in future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 45);
      const futureDateString = futureDate.toISOString().split('T')[0];
      
      const result = detectFutureDate(futureDateString);
      expect(result?.severity).toBe('HIGH');
    });

    it('should handle invalid date formats', () => {
      const result = detectFutureDate('invalid-date');
      expect(result).not.toBeNull();
      expect(result?.type).toBe('FUTURE_DATE');
      expect(result?.confidence).toBe(0.5);
    });
  });

  describe('detectUnusualAmount', () => {
    it('should return null for normal amounts', () => {
      const result = detectUnusualAmount(50, 'Restaurant ABC', samplePolicy);
      expect(result).toBeNull();
    });

    it('should detect unusually high amounts', () => {
      const result = detectUnusualAmount(300, 'Restaurant ABC', samplePolicy);
      expect(result).not.toBeNull();
      expect(result?.type).toBe('UNUSUAL_AMOUNT');
    });

    it('should assign severity based on percentage over baseline', () => {
      // Restaurant baseline max is 200
      const lowResult = detectUnusualAmount(250, 'Restaurant ABC', samplePolicy);
      expect(lowResult?.severity).toBe('LOW');

      const mediumResult = detectUnusualAmount(450, 'Restaurant ABC', samplePolicy);
      expect(mediumResult?.severity).toBe('MEDIUM');

      const highResult = detectUnusualAmount(700, 'Restaurant ABC', samplePolicy);
      expect(highResult?.severity).toBe('HIGH');
    });

    it('should detect amounts suspiciously close to policy limit', () => {
      const result = detectUnusualAmount(98, 'Restaurant ABC', samplePolicy);
      expect(result).not.toBeNull();
      expect(result?.description).toContain('suspiciously close to policy limit');
    });

    it('should categorize different vendor types', () => {
      const hotelResult = detectUnusualAmount(600, 'Marriott Hotel', samplePolicy);
      expect(hotelResult).not.toBeNull();
      expect(hotelResult?.description).toContain('hotel');

      const taxiResult = detectUnusualAmount(150, 'Uber Taxi', samplePolicy);
      expect(taxiResult).not.toBeNull();
      expect(taxiResult?.description).toContain('taxi');
    });
  });

  describe('calculateRiskScore', () => {
    it('should return 0 for no indicators', () => {
      const score = calculateRiskScore([]);
      expect(score).toBe(0);
    });

    it('should calculate score for single indicator', () => {
      const indicators: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'HIGH',
          description: 'Test',
          confidence: 1.0,
        },
      ];
      const score = calculateRiskScore(indicators);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('should calculate higher scores for multiple indicators', () => {
      const singleIndicator: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'MEDIUM',
          description: 'Test',
          confidence: 1.0,
        },
      ];

      const multipleIndicators: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'MEDIUM',
          description: 'Test',
          confidence: 1.0,
        },
        {
          type: 'UNUSUAL_AMOUNT',
          severity: 'MEDIUM',
          description: 'Test',
          confidence: 1.0,
        },
      ];

      const singleScore = calculateRiskScore(singleIndicator);
      const multipleScore = calculateRiskScore(multipleIndicators);
      
      expect(multipleScore).toBeGreaterThan(singleScore);
    });

    it('should cap score at 100', () => {
      const manyIndicators: FraudIndicator[] = Array(10).fill({
        type: 'FUTURE_DATE',
        severity: 'HIGH',
        description: 'Test',
        confidence: 1.0,
      });

      const score = calculateRiskScore(manyIndicators);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('should adjust score by confidence', () => {
      const highConfidence: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'HIGH',
          description: 'Test',
          confidence: 1.0,
        },
      ];

      const lowConfidence: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'HIGH',
          description: 'Test',
          confidence: 0.5,
        },
      ];

      const highScore = calculateRiskScore(highConfidence);
      const lowScore = calculateRiskScore(lowConfidence);
      
      expect(highScore).toBeGreaterThan(lowScore);
    });
  });

  describe('determineRecommendation', () => {
    it('should recommend APPROVE for low risk', () => {
      const recommendation = determineRecommendation(20, []);
      expect(recommendation).toBe('APPROVE');
    });

    it('should recommend REVIEW for risk score > 50', () => {
      const recommendation = determineRecommendation(60, []);
      expect(recommendation).toBe('REVIEW');
    });

    it('should recommend REVIEW for any HIGH severity indicator', () => {
      const indicators: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'HIGH',
          description: 'Test',
          confidence: 1.0,
        },
      ];
      const recommendation = determineRecommendation(30, indicators);
      expect(recommendation).toBe('REVIEW');
    });

    it('should recommend REVIEW for multiple MEDIUM severity indicators', () => {
      const indicators: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'MEDIUM',
          description: 'Test',
          confidence: 1.0,
        },
        {
          type: 'UNUSUAL_AMOUNT',
          severity: 'MEDIUM',
          description: 'Test',
          confidence: 1.0,
        },
      ];
      const recommendation = determineRecommendation(30, indicators);
      expect(recommendation).toBe('REVIEW');
    });

    it('should recommend APPROVE for single LOW severity indicator', () => {
      const indicators: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'LOW',
          description: 'Test',
          confidence: 1.0,
        },
      ];
      const recommendation = determineRecommendation(10, indicators);
      expect(recommendation).toBe('APPROVE');
    });
  });

  describe('analyzeExpenseForFraud', () => {
    it('should return clean analysis for normal expense', () => {
      const result = analyzeExpenseForFraud(sampleExpense, samplePolicy);
      expect(result.riskScore).toBeLessThan(50);
      expect(result.recommendation).toBe('APPROVE');
    });

    it('should detect future date fraud', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const futureExpense = {
        ...sampleExpense,
        date: futureDate.toISOString().split('T')[0],
      };

      const result = analyzeExpenseForFraud(futureExpense, samplePolicy);
      expect(result.indicators.length).toBeGreaterThan(0);
      expect(result.indicators.some(i => i.type === 'FUTURE_DATE')).toBe(true);
    });

    it('should detect unusual amount fraud', () => {
      const highAmountExpense = {
        ...sampleExpense,
        totalAmount: 500,
      };

      const result = analyzeExpenseForFraud(highAmountExpense, samplePolicy);
      expect(result.indicators.length).toBeGreaterThan(0);
      expect(result.indicators.some(i => i.type === 'UNUSUAL_AMOUNT')).toBe(true);
    });

    it('should detect multiple fraud indicators', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const suspiciousExpense = {
        ...sampleExpense,
        date: futureDate.toISOString().split('T')[0],
        totalAmount: 500,
      };

      const result = analyzeExpenseForFraud(suspiciousExpense, samplePolicy);
      expect(result.indicators.length).toBeGreaterThanOrEqual(2);
      expect(result.riskScore).toBeGreaterThan(30);
    });
  });

  describe('formatFraudAnalysis', () => {
    it('should format clean analysis', () => {
      const result = analyzeExpenseForFraud(sampleExpense, samplePolicy);
      const formatted = formatFraudAnalysis(result);
      expect(formatted).toContain('Risk Score');
      expect(formatted).toContain('No fraud indicators detected');
    });

    it('should format analysis with indicators', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const futureExpense = {
        ...sampleExpense,
        date: futureDate.toISOString().split('T')[0],
      };

      const result = analyzeExpenseForFraud(futureExpense, samplePolicy);
      const formatted = formatFraudAnalysis(result);
      expect(formatted).toContain('Fraud Indicators');
      expect(formatted).toContain('FUTURE_DATE');
      expect(formatted).toContain('Confidence');
    });
  });

  describe('getFraudIndicatorSummary', () => {
    it('should return "No fraud indicators" for empty array', () => {
      expect(getFraudIndicatorSummary([])).toBe('No fraud indicators');
    });

    it('should summarize indicators by severity', () => {
      const indicators: FraudIndicator[] = [
        {
          type: 'FUTURE_DATE',
          severity: 'HIGH',
          description: 'Test',
          confidence: 1.0,
        },
        {
          type: 'UNUSUAL_AMOUNT',
          severity: 'MEDIUM',
          description: 'Test',
          confidence: 1.0,
        },
        {
          type: 'SUSPICIOUS_VENDOR',
          severity: 'LOW',
          description: 'Test',
          confidence: 1.0,
        },
      ];

      const summary = getFraudIndicatorSummary(indicators);
      expect(summary).toContain('3 indicator(s)');
      expect(summary).toContain('high severity');
      expect(summary).toContain('medium severity');
      expect(summary).toContain('low severity');
    });
  });
});
