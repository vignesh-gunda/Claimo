/**
 * Expense Agent Core
 * Orchestrates expense processing using Claude and multiple tools
 */

import Anthropic from '@anthropic-ai/sdk';
import {
  ExpenseDecision,
  AgentReasoning,
  ExtractedReceiptData,
  PolicyValidationResult,
  FraudAnalysisResult,
  FraudIndicator,
  ExpensePolicy,
  DecisionType,
} from '@/types';
import { createDefaultToolRegistry, ToolRegistry } from './tools';
import { generateExpenseId } from '@/lib/redis/utils';
import { validateExpenseAgainstPolicy } from '@/lib/policy/validator';
import { detectPII } from '@/lib/skyflow/pii-detector';

export interface ProcessExpenseInput {
  receiptImage: Buffer;
  userId: string;
  department: string;
  mimeType?: string;
  userEdits?: Partial<ExtractedReceiptData>; // User-provided edits (including attendees)
}

/**
 * Expense Agent - Autonomous agent for processing expense reports
 */
export class ExpenseAgent {
  private client: Anthropic;
  private toolRegistry: ToolRegistry;
  private reasoning: AgentReasoning[] = [];
  private stepCounter = 0;

  constructor(toolRegistry?: ToolRegistry) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY environment variable is required');
    }

    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    this.toolRegistry = toolRegistry || createDefaultToolRegistry();
  }

  /**
   * Process an expense from receipt image to final decision
   */
  async processExpense(input: ProcessExpenseInput): Promise<ExpenseDecision> {
    const { receiptImage, userId, department, mimeType = 'image/jpeg' } = input;

    // Reset reasoning for new expense
    this.reasoning = [];
    this.stepCounter = 0;

    // Generate unique expense ID
    const expenseId = generateExpenseId();

    try {
      // Step 1: Analyze receipt image
      let extractedData = await this.analyzeReceipt(receiptImage, mimeType, expenseId);

      // Apply user edits (including attendee information) before further processing
      if (input.userEdits) {
        extractedData = {
          ...extractedData,
          ...input.userEdits,
        };
        this.addReasoning(
          'Applied user-provided edits',
          'user_input',
          'Anthropic',
          `User provided additional information: ${input.userEdits.mealMetadata ? 'attendee data' : 'field corrections'}`
        );
      }

      // Step 2: Store receipt in Redis
      await this.storeReceipt(expenseId, receiptImage, mimeType, userId);

      // Step 3: Fetch applicable policy
      const policy = await this.fetchPolicy(extractedData.category, department);

      // Step 4: Vault PII if detected
      const vaultedData = await this.vaultPIIIfNeeded(extractedData, expenseId);

      // Step 5: Detect fraud patterns (now includes attendee data)
      const fraudAnalysis = await this.detectFraud(vaultedData, policy);

      // Step 6: Validate against policy
      const policyValidation = await this.validatePolicy(vaultedData, policy);

      // Step 7: Make final decision
      const decision = this.makeDecision(
        vaultedData,
        policy,
        policyValidation,
        fraudAnalysis
      );

      // Return complete expense decision
      return {
        decision,
        expenseId,
        reasoning: this.reasoning,
        extractedData: vaultedData,
        policyValidation,
        fraudAnalysis,
        timestamp: new Date(),
      };
    } catch (error) {
      // Log error and return error decision
      this.addReasoning(
        'Error occurred during processing',
        'error_handler',
        'Anthropic',
        error instanceof Error ? error.message : 'Unknown error'
      );

      throw error;
    }
  }

  /**
   * Step 1: Analyze receipt using Claude Vision
   */
  private async analyzeReceipt(
    receiptImage: Buffer,
    mimeType: string,
    expenseId: string
  ): Promise<ExtractedReceiptData> {
    const tool = this.toolRegistry.get('analyze_receipt_image');
    if (!tool) {
      throw new Error('analyze_receipt_image tool not found');
    }

    const imageBase64 = receiptImage.toString('base64');

    const result = await tool.execute({
      imageBase64,
      mimeType,
    });

    this.addReasoning(
      'Analyzed receipt image using Claude Vision',
      'analyze_receipt_image',
      'Anthropic',
      `Extracted data from receipt: ${result.vendor}, $${result.totalAmount}, Category: ${result.category}`,
      result.confidence.amount
    );

    // Check for low confidence scores
    const lowConfidenceFields = [];
    if (result.confidence.vendor < 0.7) lowConfidenceFields.push('vendor');
    if (result.confidence.date < 0.7) lowConfidenceFields.push('date');
    if (result.confidence.amount < 0.7) lowConfidenceFields.push('amount');

    if (lowConfidenceFields.length > 0) {
      this.addReasoning(
        'Low confidence detected in extracted fields',
        'confidence_check',
        'Anthropic',
        `Fields with low confidence: ${lowConfidenceFields.join(', ')}. Manual review recommended.`
      );
    }

    return result;
  }

  /**
   * Step 2: Store receipt in Redis
   */
  private async storeReceipt(
    expenseId: string,
    receiptImage: Buffer,
    mimeType: string,
    userId: string
  ): Promise<void> {
    const tool = this.toolRegistry.get('store_in_redis');
    if (!tool) {
      throw new Error('store_in_redis tool not found');
    }

    const key = `expense:${expenseId}:receipt`;

    await tool.execute({
      key,
      data: {
        imageBuffer: receiptImage,
        contentType: mimeType,
        userId,
        uploadedAt: new Date(),
      },
    });

    this.addReasoning(
      'Stored receipt image in Redis',
      'store_in_redis',
      'Redis',
      `Receipt stored with key: ${key}, TTL: 7 days`
    );
  }

  /**
   * Step 3: Fetch applicable policy from Sanity
   */
  private async fetchPolicy(
    category: string,
    department: string
  ): Promise<ExpensePolicy> {
    const tool = this.toolRegistry.get('fetch_company_policy');
    if (!tool) {
      throw new Error('fetch_company_policy tool not found');
    }

    const policy = await tool.execute({
      category,
      department,
    });

    this.addReasoning(
      'Retrieved company expense policy',
      'fetch_company_policy',
      'Sanity',
      `Policy for ${category} in ${department}: Limit $${policy.limit}, Auto-approve threshold $${policy.autoApproveThreshold}`
    );

    return policy;
  }

  /**
   * Step 4: Vault PII if detected
   */
  private async vaultPIIIfNeeded(
    extractedData: ExtractedReceiptData,
    expenseId: string
  ): Promise<ExtractedReceiptData> {
    try {
      // Detect PII in extracted data
      const piiData = detectPII(extractedData);

      if (Object.keys(piiData).length === 0) {
        this.addReasoning(
          'No PII detected in extracted data',
          'pii_detection',
          'Skyflow',
          'No sensitive data requires vaulting'
        );
        return extractedData;
      }

      // Vault the PII
      const tool = this.toolRegistry.get('vault_sensitive_data');
      if (!tool) {
        console.warn('⚠️  Skyflow vaulting tool not available, skipping PII vaulting');
        this.addReasoning(
          'Skyflow vaulting unavailable',
          'pii_detection',
          'Skyflow',
          'PII detected but vaulting skipped (Skyflow not configured)'
        );
        return extractedData;
      }

      const vaultResult = await tool.execute({
        data: piiData,
        expenseId,
      });

      this.addReasoning(
        'Vaulted sensitive PII data',
        'vault_sensitive_data',
        'Skyflow',
        `Vaulted ${vaultResult.vaultedFields.length} fields: ${vaultResult.vaultedFields.join(', ')}`
      );

      // Return data with PII tokens
      return {
        ...extractedData,
        piiTokens: vaultResult.tokens as any,
      };
    } catch (error) {
      // If Skyflow fails, log warning and continue without vaulting
      console.warn('⚠️  Skyflow vaulting failed, continuing without PII vaulting:', error);
      this.addReasoning(
        'Skyflow vaulting failed',
        'pii_detection',
        'Skyflow',
        `PII vaulting skipped due to error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
      return extractedData;
    }
  }

  /**
   * Step 5: Detect fraud patterns
   */
  private async detectFraud(
    extractedData: ExtractedReceiptData,
    policy: ExpensePolicy
  ): Promise<FraudAnalysisResult> {
    const tool = this.toolRegistry.get('detect_fraud_patterns');
    if (!tool) {
      throw new Error('detect_fraud_patterns tool not found');
    }

    const fraudAnalysis = await tool.execute({
      expenseData: extractedData,
      policy,
    });

    const indicatorSummary =
      fraudAnalysis.indicators.length > 0
        ? fraudAnalysis.indicators.map((indicator: FraudIndicator) => `${indicator.type} (${indicator.severity})`).join(', ')
        : 'None';

    this.addReasoning(
      'Analyzed expense for fraud patterns',
      'detect_fraud_patterns',
      'Anthropic',
      `Risk score: ${fraudAnalysis.riskScore}/100, Indicators: ${indicatorSummary}, Recommendation: ${fraudAnalysis.recommendation}`
    );

    return fraudAnalysis;
  }

  /**
   * Step 6: Validate against policy
   */
  private async validatePolicy(
    extractedData: ExtractedReceiptData,
    policy: ExpensePolicy
  ): Promise<PolicyValidationResult> {
    const validation = validateExpenseAgainstPolicy(extractedData, policy);

    const violationSummary =
      validation.violations.length > 0
        ? validation.violations.map((v) => v.type).join(', ')
        : 'None';

    this.addReasoning(
      'Validated expense against company policy',
      'policy_validation',
      'Sanity',
      `Valid: ${validation.isValid}, Violations: ${violationSummary}`
    );

    return validation;
  }

  /**
   * Step 7: Make final decision
   */
  private makeDecision(
    extractedData: ExtractedReceiptData,
    policy: ExpensePolicy,
    policyValidation: PolicyValidationResult,
    fraudAnalysis: FraudAnalysisResult
  ): DecisionType {
    let decision: DecisionType;
    let reasoning: string;

    // Decision logic based on requirements 7.1, 7.2, 7.3

    // Check for policy violations first (REJECTED)
    if (!policyValidation.isValid) {
      decision = 'REJECTED';
      reasoning = `Expense rejected due to policy violations: ${policyValidation.violations
        .map((v) => v.message)
        .join('; ')}`;
    }
    // Check for high fraud risk (NEEDS_REVIEW)
    else if (fraudAnalysis.riskScore > 50) {
      decision = 'NEEDS_REVIEW';
      reasoning = `Expense flagged for review due to high fraud risk score (${fraudAnalysis.riskScore}/100)`;
    }
    // Check for fraud indicators (NEEDS_REVIEW)
    else if (fraudAnalysis.indicators.length > 0) {
      decision = 'NEEDS_REVIEW';
      reasoning = `Expense flagged for review due to fraud indicators: ${fraudAnalysis.indicators
        .map((i) => i.type)
        .join(', ')}`;
    }
    // Check if amount exceeds auto-approve threshold (NEEDS_REVIEW)
    else if (extractedData.totalAmount > policy.autoApproveThreshold) {
      decision = 'NEEDS_REVIEW';
      reasoning = `Expense amount ($${extractedData.totalAmount}) exceeds auto-approve threshold ($${policy.autoApproveThreshold})`;
    }
    // Auto-approve if all checks pass
    else {
      decision = 'APPROVED';
      reasoning = `Expense auto-approved: Amount $${extractedData.totalAmount} is within policy limits and no fraud indicators detected`;
    }

    this.addReasoning('Made final decision', 'decision_logic', 'Anthropic', reasoning);

    return decision;
  }

  /**
   * Add a reasoning step to the tracking array
   */
  private addReasoning(
    action: string,
    tool: string,
    sponsor: 'Anthropic' | 'Redis' | 'Sanity' | 'Skyflow',
    result: string,
    confidence?: number
  ): void {
    this.stepCounter++;
    this.reasoning.push({
      step: this.stepCounter,
      action,
      tool,
      sponsor,
      result,
      confidence,
    });
  }
}
