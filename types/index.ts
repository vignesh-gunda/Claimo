/**
 * Core Type Definitions for Claimo Expense Management System
 * 
 * This file contains all TypeScript interfaces and types used throughout the application.
 * Based on the design document specifications.
 */

// ============================================
// Enums
// ============================================

/**
 * Expense categories supported by the system
 */
export type ExpenseCategory =
  | 'Meals & Entertainment'
  | 'Travel'
  | 'Office Supplies'
  | 'Personal Care'
  | 'Other';

/**
 * Decision types for expense processing
 */
export type DecisionType = 'APPROVED' | 'REJECTED' | 'NEEDS_REVIEW';

/**
 * Sponsor services integrated in the system
 */
export type SponsorService = 'Anthropic' | 'Redis' | 'Sanity' | 'Skyflow';

/**
 * Policy violation types
 */
export type PolicyViolationType =
  | 'AMOUNT_EXCEEDED'
  | 'CATEGORY_NOT_ALLOWED'
  | 'MISSING_REQUIRED_FIELD';

/**
 * Fraud indicator types
 */
export type FraudIndicatorType =
  | 'FUTURE_DATE'
  | 'UNUSUAL_AMOUNT'
  | 'DUPLICATE_RECEIPT'
  | 'SUSPICIOUS_VENDOR'
  | 'MISSING_ATTENDEES'
  | 'EXCESSIVE_AMOUNT_PER_PERSON'
  | 'DUPLICATE_ATTENDEES';

/**
 * Severity levels for fraud indicators
 */
export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

/**
 * Fraud detection recommendations
 */
export type FraudRecommendation = 'APPROVE' | 'REVIEW' | 'REJECT';

/**
 * Expense processing status
 */
export type ExpenseStatus = 'PROCESSING' | 'COMPLETED' | 'ERROR';

/**
 * Error codes for the system
 */
export enum ErrorCode {
  INVALID_FILE_FORMAT = 'INVALID_FILE_FORMAT',
  REDIS_FAILURE = 'REDIS_FAILURE',
  VISION_API_ERROR = 'VISION_API_ERROR',
  POLICY_UNAVAILABLE = 'POLICY_UNAVAILABLE',
  SKYFLOW_ERROR = 'SKYFLOW_ERROR',
  LOW_CONFIDENCE = 'LOW_CONFIDENCE',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AGENT_TOOL_FAILURE = 'AGENT_TOOL_FAILURE',
}

// ============================================
// Receipt Processing Types
// ============================================

/**
 * Individual item on a receipt
 */
export interface ReceiptItem {
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

/**
 * Confidence scores for extracted data
 */
export interface ConfidenceScores {
  vendor: number;
  date: number;
  amount: number;
}

/**
 * PII tokens returned from Skyflow
 */
export interface PIITokens {
  employeeNames?: string[];
  clientNames?: string[];
  creditCardNumbers?: string[];
  attendeeTokens?: string[]; // Tokens for attendee names
}

/**
 * Attendee at a meal or meeting
 */
export interface Attendee {
  name: string;
  role: string;
  company?: string; // For external clients
  employeeId?: string; // For internal employees
  isClient: boolean;
}

/**
 * Meal/Entertainment specific metadata
 */
export interface MealMetadata {
  attendees: Attendee[];
  purpose: string; // "Team dinner", "Client meeting", etc.
}

/**
 * Extracted receipt data from Claude Vision API
 */
export interface ExtractedReceiptData {
  vendor: string;
  date: string;
  totalAmount: number;
  tax: number;
  items: ReceiptItem[];
  category: ExpenseCategory;
  confidence: ConfidenceScores;
  piiTokens?: PIITokens;
  mealMetadata?: MealMetadata; // For Meals & Entertainment expenses
}

// ============================================
// Policy Management Types
// ============================================

/**
 * Expense policy from Sanity CMS
 */
export interface ExpensePolicy {
  id: string;
  department: string;
  category: ExpenseCategory;
  limit: number;
  autoApproveThreshold: number;
  requiresJustification: boolean;
  requiredFields: string[];
  allowed: boolean;
  rejectionMessage?: string;
  version: number;
  updatedAt: Date;
}

/**
 * Policy violation details
 */
export interface PolicyViolation {
  type: PolicyViolationType;
  message: string;
  policyReference: string;
  overage?: number;
}

/**
 * Result of policy validation
 */
export interface PolicyValidationResult {
  isValid: boolean;
  violations: PolicyViolation[];
  requiredFields: string[];
  policyCitations: string[];
}

// ============================================
// Fraud Detection Types
// ============================================

/**
 * Individual fraud indicator
 */
export interface FraudIndicator {
  type: FraudIndicatorType;
  severity: SeverityLevel;
  description: string;
  confidence: number;
}

/**
 * Result of fraud analysis
 */
export interface FraudAnalysisResult {
  riskScore: number; // 0-100
  indicators: FraudIndicator[];
  recommendation: FraudRecommendation;
}

// ============================================
// Agent Types
// ============================================

/**
 * Agent reasoning step
 */
export interface AgentReasoning {
  step: number;
  action: string;
  tool: string;
  sponsor: SponsorService;
  result: string;
  confidence?: number;
}

/**
 * Final expense decision from the agent
 */
export interface ExpenseDecision {
  decision: DecisionType;
  expenseId: string;
  reasoning: AgentReasoning[];
  extractedData: ExtractedReceiptData;
  policyValidation: PolicyValidationResult;
  fraudAnalysis: FraudAnalysisResult;
  timestamp: Date;
}

/**
 * Base interface for agent tools
 */
export interface AgentTool {
  name: string;
  description: string;
  inputSchema: object;
  execute(params: any): Promise<any>;
}

// ============================================
// API Request/Response Types
// ============================================

/**
 * Request to upload a receipt
 */
export interface UploadReceiptRequest {
  image: File;
  userId: string;
  department: string;
}

/**
 * Response from receipt upload
 */
export interface UploadReceiptResponse {
  expenseId: string;
  redisKey: string;
  message: string;
}

/**
 * Request to process an expense
 */
export interface ProcessExpenseRequest {
  expenseId: string;
  redisKey: string;
  userId: string;
  department: string;
  userEdits?: Partial<ExtractedReceiptData>;
}

/**
 * Response from expense processing
 */
export interface ProcessExpenseResponse extends ExpenseDecision {}

/**
 * Response for getting an expense
 */
export interface GetExpenseResponse {
  expense: ExpenseDecision;
  receiptUrl?: string;
}

/**
 * Response for getting policies
 */
export interface GetPoliciesResponse {
  policies: ExpensePolicy[];
}

// ============================================
// Redis Data Types
// ============================================

/**
 * Receipt data stored in Redis
 */
export interface RedisReceiptData {
  imageBuffer: Buffer;
  contentType: string;
  uploadedAt: Date;
  userId: string;
}

/**
 * Expense metadata stored in Redis
 */
export interface RedisExpenseMetadata {
  expenseId: string;
  userId: string;
  department: string;
  status: ExpenseStatus;
  extractedData?: ExtractedReceiptData;
  decision?: ExpenseDecision;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Error Handling Types
// ============================================

/**
 * Error response structure
 */
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
    retryable: boolean;
  };
  timestamp: Date;
}

// ============================================
// Skyflow Types
// ============================================

/**
 * Skyflow vault schema structure
 */
export interface SkyflowVaultSchema {
  tables: {
    employee_names: {
      fields: {
        name: string;
        expense_id: string;
        created_at: Date;
      };
    };
    client_names: {
      fields: {
        name: string;
        expense_id: string;
        created_at: Date;
      };
    };
    credit_cards: {
      fields: {
        card_number: string;
        expense_id: string;
        created_at: Date;
      };
    };
  };
}

// ============================================
// Utility Types
// ============================================

/**
 * File format validation result
 */
export interface FileFormatValidation {
  accepted: boolean;
  format?: string;
  error?: string;
}

/**
 * Retry configuration
 */
export interface RetryConfig {
  maxAttempts: number;
  delayMs: number;
  backoffMultiplier?: number;
}
