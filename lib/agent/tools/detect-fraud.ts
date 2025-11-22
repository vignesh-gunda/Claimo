/**
 * Detect Fraud Patterns Tool
 * Analyzes expenses for fraud indicators
 */

import { AgentTool } from './base';
import { ExtractedReceiptData, ExpensePolicy, FraudAnalysisResult } from '@/types';
import { analyzeExpenseForFraud } from '@/lib/fraud/detector';

interface DetectFraudInput {
  expenseData: ExtractedReceiptData;
  policy: ExpensePolicy;
}

/**
 * Tool for detecting fraud patterns in expense data
 */
export class DetectFraudTool implements AgentTool<DetectFraudInput, FraudAnalysisResult> {
  name = 'detect_fraud_patterns';
  description = 'Analyzes expense data for fraud indicators including future dates, unusual amounts, duplicate receipts, and suspicious vendors. Returns a risk score (0-100) and specific fraud indicators with severity levels.';
  sponsor = 'Anthropic' as const;
  
  inputSchema = {
    type: 'object' as const,
    properties: {
      expenseData: {
        type: 'object',
        description: 'Extracted receipt data to analyze for fraud',
      },
      policy: {
        type: 'object',
        description: 'Applicable expense policy for context',
      },
    },
    required: ['expenseData', 'policy'],
  };

  async execute(params: DetectFraudInput): Promise<FraudAnalysisResult> {
    const { expenseData, policy } = params;

    try {
      const fraudAnalysis = analyzeExpenseForFraud(expenseData, policy);
      return fraudAnalysis;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to detect fraud patterns: ${error.message}`);
      }
      throw new Error('Failed to detect fraud patterns: Unknown error');
    }
  }
}
