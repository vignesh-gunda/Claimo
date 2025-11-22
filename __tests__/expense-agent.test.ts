/**
 * Expense Agent Tests
 * Tests for the core ExpenseAgent orchestration
 */

import { ExpenseAgent } from '@/lib/agent/expense-agent';
import { ToolRegistry } from '@/lib/agent/tools';
import { ExpensePolicy, ExtractedReceiptData, FraudAnalysisResult } from '@/types';

// Mock the tool registry
const createMockToolRegistry = () => {
  const registry = new ToolRegistry();

  // Mock analyze_receipt_image tool
  registry.register({
    name: 'analyze_receipt_image',
    description: 'Mock receipt analyzer',
    sponsor: 'Anthropic',
    inputSchema: { type: 'object', properties: {} },
    execute: jest.fn().mockResolvedValue({
      vendor: 'Test Vendor',
      date: '2024-01-15',
      totalAmount: 50.00,
      tax: 5.00,
      items: [
        {
          description: 'Test Item',
          quantity: 1,
          unitPrice: 50.00,
          totalPrice: 50.00,
        },
      ],
      category: 'Meals & Entertainment',
      confidence: {
        vendor: 0.95,
        date: 0.90,
        amount: 0.98,
      },
    }),
  });

  // Mock store_in_redis tool
  registry.register({
    name: 'store_in_redis',
    description: 'Mock Redis storage',
    sponsor: 'Redis',
    inputSchema: { type: 'object', properties: {} },
    execute: jest.fn().mockResolvedValue({
      success: true,
      key: 'expense:test:receipt',
    }),
  });

  // Mock fetch_company_policy tool
  registry.register({
    name: 'fetch_company_policy',
    description: 'Mock policy fetcher',
    sponsor: 'Sanity',
    inputSchema: { type: 'object', properties: {} },
    execute: jest.fn().mockResolvedValue({
      id: 'policy-1',
      department: 'Engineering',
      category: 'Meals & Entertainment',
      limit: 100,
      autoApproveThreshold: 75,
      requiresJustification: false,
      requiredFields: ['vendor', 'date', 'totalAmount'],
      allowed: true,
      version: 1,
      updatedAt: new Date(),
    } as ExpensePolicy),
  });

  // Mock vault_sensitive_data tool
  registry.register({
    name: 'vault_sensitive_data',
    description: 'Mock PII vaulting',
    sponsor: 'Skyflow',
    inputSchema: { type: 'object', properties: {} },
    execute: jest.fn().mockResolvedValue({
      tokens: {},
      vaultedFields: [],
    }),
  });

  // Mock detect_fraud_patterns tool
  registry.register({
    name: 'detect_fraud_patterns',
    description: 'Mock fraud detector',
    sponsor: 'Anthropic',
    inputSchema: { type: 'object', properties: {} },
    execute: jest.fn().mockResolvedValue({
      riskScore: 10,
      indicators: [],
      recommendation: 'APPROVE',
    } as FraudAnalysisResult),
  });

  return registry;
};

describe('ExpenseAgent', () => {
  let agent: ExpenseAgent;
  let mockRegistry: ToolRegistry;

  beforeEach(() => {
    mockRegistry = createMockToolRegistry();
    agent = new ExpenseAgent(mockRegistry);
  });

  describe('Constructor', () => {
    it('should create agent with default registry', () => {
      const defaultAgent = new ExpenseAgent();
      expect(defaultAgent).toBeInstanceOf(ExpenseAgent);
    });

    it('should create agent with custom registry', () => {
      expect(agent).toBeInstanceOf(ExpenseAgent);
    });

    it('should throw if ANTHROPIC_API_KEY is missing', () => {
      const originalKey = process.env.ANTHROPIC_API_KEY;
      delete process.env.ANTHROPIC_API_KEY;

      expect(() => new ExpenseAgent()).toThrow('ANTHROPIC_API_KEY');

      process.env.ANTHROPIC_API_KEY = originalKey;
    });
  });

  describe('processExpense', () => {
    const mockReceiptImage = Buffer.from('fake-image-data');
    const mockInput = {
      receiptImage: mockReceiptImage,
      userId: 'user-123',
      department: 'Engineering',
    };

    it('should process expense and return decision', async () => {
      const decision = await agent.processExpense(mockInput);

      expect(decision).toHaveProperty('decision');
      expect(decision).toHaveProperty('expenseId');
      expect(decision).toHaveProperty('reasoning');
      expect(decision).toHaveProperty('extractedData');
      expect(decision).toHaveProperty('policyValidation');
      expect(decision).toHaveProperty('fraudAnalysis');
      expect(decision).toHaveProperty('timestamp');
    });

    it('should generate unique expense ID', async () => {
      const decision1 = await agent.processExpense(mockInput);
      const decision2 = await agent.processExpense(mockInput);

      expect(decision1.expenseId).not.toBe(decision2.expenseId);
    });

    it('should include reasoning steps', async () => {
      const decision = await agent.processExpense(mockInput);

      expect(decision.reasoning.length).toBeGreaterThan(0);
      expect(decision.reasoning[0]).toHaveProperty('step');
      expect(decision.reasoning[0]).toHaveProperty('action');
      expect(decision.reasoning[0]).toHaveProperty('tool');
      expect(decision.reasoning[0]).toHaveProperty('sponsor');
      expect(decision.reasoning[0]).toHaveProperty('result');
    });

    it('should call all required tools', async () => {
      await agent.processExpense(mockInput);

      const analyzeTool = mockRegistry.get('analyze_receipt_image');
      const storeTool = mockRegistry.get('store_in_redis');
      const policyTool = mockRegistry.get('fetch_company_policy');
      const fraudTool = mockRegistry.get('detect_fraud_patterns');

      expect(analyzeTool?.execute).toHaveBeenCalled();
      expect(storeTool?.execute).toHaveBeenCalled();
      expect(policyTool?.execute).toHaveBeenCalled();
      expect(fraudTool?.execute).toHaveBeenCalled();
    });

    it('should auto-approve compliant low-amount expenses', async () => {
      const decision = await agent.processExpense(mockInput);

      // Amount is $50, threshold is $75, no violations
      expect(decision.decision).toBe('APPROVED');
    });

    it('should flag for review when amount exceeds auto-approve threshold', async () => {
      // Mock higher amount
      const analyzeTool = mockRegistry.get('analyze_receipt_image');
      (analyzeTool?.execute as jest.Mock).mockResolvedValueOnce({
        vendor: 'Test Vendor',
        date: '2024-01-15',
        totalAmount: 80.00, // Above $75 threshold
        tax: 8.00,
        items: [],
        category: 'Meals & Entertainment',
        confidence: { vendor: 0.95, date: 0.90, amount: 0.98 },
      });

      const decision = await agent.processExpense(mockInput);

      expect(decision.decision).toBe('NEEDS_REVIEW');
    });

    it('should flag for review when fraud indicators present', async () => {
      // Mock fraud indicators
      const fraudTool = mockRegistry.get('detect_fraud_patterns');
      (fraudTool?.execute as jest.Mock).mockResolvedValueOnce({
        riskScore: 30,
        indicators: [
          {
            type: 'UNUSUAL_AMOUNT',
            severity: 'MEDIUM',
            description: 'Amount is unusually high',
            confidence: 0.8,
          },
        ],
        recommendation: 'REVIEW',
      });

      const decision = await agent.processExpense(mockInput);

      expect(decision.decision).toBe('NEEDS_REVIEW');
    });

    it('should flag for review when risk score > 50', async () => {
      // Mock high risk score
      const fraudTool = mockRegistry.get('detect_fraud_patterns');
      (fraudTool?.execute as jest.Mock).mockResolvedValueOnce({
        riskScore: 75,
        indicators: [],
        recommendation: 'REVIEW',
      });

      const decision = await agent.processExpense(mockInput);

      expect(decision.decision).toBe('NEEDS_REVIEW');
    });

    it('should track reasoning steps in order', async () => {
      const decision = await agent.processExpense(mockInput);

      // Check that steps are numbered sequentially
      for (let i = 0; i < decision.reasoning.length; i++) {
        expect(decision.reasoning[i].step).toBe(i + 1);
      }
    });

    it('should include sponsor information in reasoning', async () => {
      const decision = await agent.processExpense(mockInput);

      const sponsors = decision.reasoning.map(r => r.sponsor);
      expect(sponsors).toContain('Anthropic');
      expect(sponsors).toContain('Redis');
      expect(sponsors).toContain('Sanity');
    });
  });

  describe('Decision Logic', () => {
    const mockReceiptImage = Buffer.from('fake-image-data');
    const mockInput = {
      receiptImage: mockReceiptImage,
      userId: 'user-123',
      department: 'Engineering',
    };

    it('should reject when policy violations exist', async () => {
      // Mock policy that doesn't allow the category
      const policyTool = mockRegistry.get('fetch_company_policy');
      (policyTool?.execute as jest.Mock).mockResolvedValueOnce({
        id: 'policy-1',
        department: 'Engineering',
        category: 'Meals & Entertainment',
        limit: 100,
        autoApproveThreshold: 75,
        requiresJustification: false,
        requiredFields: ['vendor', 'date', 'totalAmount'],
        allowed: false, // Not allowed
        rejectionMessage: 'This category is not allowed',
        version: 1,
        updatedAt: new Date(),
      });

      const decision = await agent.processExpense(mockInput);

      expect(decision.decision).toBe('REJECTED');
      expect(decision.policyValidation.isValid).toBe(false);
    });

    it('should include policy citations in rejection', async () => {
      // Mock policy violation
      const policyTool = mockRegistry.get('fetch_company_policy');
      (policyTool?.execute as jest.Mock).mockResolvedValueOnce({
        id: 'policy-1',
        department: 'Engineering',
        category: 'Meals & Entertainment',
        limit: 100,
        autoApproveThreshold: 75,
        requiresJustification: false,
        requiredFields: ['vendor', 'date', 'totalAmount'],
        allowed: false,
        rejectionMessage: 'Category not allowed',
        version: 1,
        updatedAt: new Date(),
      });

      const decision = await agent.processExpense(mockInput);

      expect(decision.policyValidation.policyCitations.length).toBeGreaterThan(0);
    });
  });
});
