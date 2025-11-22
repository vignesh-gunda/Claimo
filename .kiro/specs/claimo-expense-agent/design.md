# Design Document

## Overview

Claimo is an AI-powered expense management system that leverages an autonomous agent architecture to process expense reports in 30 seconds. The system orchestrates four key sponsor services through an intelligent agent powered by Anthropic Claude:

1. **Anthropic Claude** - Provides vision-based OCR for receipt extraction and multi-step reasoning for decision-making
2. **Redis** - Offers fast in-memory storage for receipt images and expense metadata
3. **Sanity CMS** - Enables dynamic policy management through a visual interface
4. **Skyflow** - Ensures PII tokenization and compliance through secure vaulting

The core innovation is the Expense Agent, which uses Claude's tool-calling capabilities to autonomously orchestrate multiple operations: extracting receipt data through vision analysis, storing images in Redis, fetching policies from Sanity, vaulting PII with Skyflow, and detecting fraud patterns. The agent provides transparent reasoning for all decisions, making the system both intelligent and explainable.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    User[Employee] -->|Upload Receipt| Frontend[Next.js Frontend]
    Frontend -->|API Request| Backend[Backend API]
    Backend -->|Orchestrate| Agent[Expense Agent]
    
    Agent -->|Vision OCR| Claude[Anthropic Claude]
    Agent -->|Store Image| Redis[Redis Store]
    Agent -->|Fetch Policy| Sanity[Sanity CMS]
    Agent -->|Vault PII| Skyflow[Skyflow Vault]
    
    Agent -->|Decision + Reasoning| Backend
    Backend -->|Response| Frontend
    Frontend -->|Display Result| User
    
    Finance[Finance Team] -->|Manage Policies| SanityStudio[Sanity Studio]
    SanityStudio -->|Update| Sanity
```

### Agent Workflow

The Expense Agent follows a multi-step reasoning process:

1. **Receipt Analysis** - Use Claude Vision to extract structured data from receipt image
2. **Storage** - Store receipt image in Redis with unique key
3. **Categorization** - Classify expense into appropriate category
4. **Policy Retrieval** - Fetch applicable policy from Sanity based on category and department
5. **PII Vaulting** - Tokenize sensitive data (names, credit cards) with Skyflow
6. **Fraud Detection** - Analyze for suspicious patterns and calculate risk score
7. **Policy Validation** - Check amount against limits and required fields
8. **Decision Making** - Determine APPROVED, REJECTED, or NEEDS_REVIEW with reasoning

### Technology Stack

- **Frontend**: Next.js 14 with TypeScript, React, Tailwind CSS
- **Backend**: Next.js API Routes with TypeScript
- **Agent Framework**: Anthropic SDK with tool calling
- **Storage**: Redis (Upstash for serverless)
- **CMS**: Sanity v3 with custom schemas
- **Security**: Skyflow SDK for tokenization
- **Deployment**: Vercel

## Components and Interfaces

### 1. Expense Agent Core

The central orchestrator that manages the expense processing workflow.

```typescript
interface ExpenseAgent {
  processExpense(receiptImage: Buffer, userId: string, department: string): Promise<ExpenseDecision>;
}

interface ExpenseDecision {
  decision: 'APPROVED' | 'REJECTED' | 'NEEDS_REVIEW';
  expenseId: string;
  reasoning: AgentReasoning[];
  extractedData: ExtractedReceiptData;
  policyValidation: PolicyValidationResult;
  fraudAnalysis: FraudAnalysisResult;
  timestamp: Date;
}

interface AgentReasoning {
  step: number;
  action: string;
  tool: string;
  sponsor: 'Anthropic' | 'Redis' | 'Sanity' | 'Skyflow';
  result: string;
  confidence?: number;
}
```

### 2. Agent Tools

Each tool represents a specific capability the agent can invoke.

```typescript
interface AgentTool {
  name: string;
  description: string;
  inputSchema: object;
  execute(params: any): Promise<any>;
}

// Tool 1: Receipt Analysis
interface AnalyzeReceiptTool extends AgentTool {
  name: 'analyze_receipt_image';
  execute(params: { imageBase64: string }): Promise<ExtractedReceiptData>;
}

// Tool 2: Redis Storage
interface StoreInRedisTool extends AgentTool {
  name: 'store_in_redis';
  execute(params: { key: string; data: any; ttl?: number }): Promise<{ success: boolean; key: string }>;
}

// Tool 3: Policy Fetching
interface FetchPolicyTool extends AgentTool {
  name: 'fetch_company_policy';
  execute(params: { category: string; department: string }): Promise<ExpensePolicy>;
}

// Tool 4: PII Vaulting
interface VaultSensitiveDataTool extends AgentTool {
  name: 'vault_sensitive_data';
  execute(params: { data: Record<string, string> }): Promise<Record<string, string>>;
}

// Tool 5: Fraud Detection
interface DetectFraudTool extends AgentTool {
  name: 'detect_fraud_patterns';
  execute(params: { expenseData: ExtractedReceiptData; policy: ExpensePolicy }): Promise<FraudAnalysisResult>;
}
```

### 3. Receipt Processing

```typescript
interface ExtractedReceiptData {
  vendor: string;
  date: string;
  totalAmount: number;
  tax: number;
  items: ReceiptItem[];
  category: ExpenseCategory;
  confidence: {
    vendor: number;
    date: number;
    amount: number;
  };
  piiTokens?: {
    employeeNames?: string[];
    clientNames?: string[];
    creditCardNumbers?: string[];
  };
}

interface ReceiptItem {
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

type ExpenseCategory = 
  | 'Meals & Entertainment'
  | 'Travel'
  | 'Office Supplies'
  | 'Personal Care'
  | 'Other';
```

### 4. Policy Management

```typescript
interface ExpensePolicy {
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

interface PolicyValidationResult {
  isValid: boolean;
  violations: PolicyViolation[];
  requiredFields: string[];
  policyCitations: string[];
}

interface PolicyViolation {
  type: 'AMOUNT_EXCEEDED' | 'CATEGORY_NOT_ALLOWED' | 'MISSING_REQUIRED_FIELD';
  message: string;
  policyReference: string;
  overage?: number;
}
```

### 5. Fraud Detection

```typescript
interface FraudAnalysisResult {
  riskScore: number; // 0-100
  indicators: FraudIndicator[];
  recommendation: 'APPROVE' | 'REVIEW' | 'REJECT';
}

interface FraudIndicator {
  type: 'FUTURE_DATE' | 'UNUSUAL_AMOUNT' | 'DUPLICATE_RECEIPT' | 'SUSPICIOUS_VENDOR';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  confidence: number;
}
```

### 6. API Endpoints

```typescript
// POST /api/expenses/upload
interface UploadReceiptRequest {
  image: File; // JPG, PNG, or PDF
  userId: string;
  department: string;
}

interface UploadReceiptResponse {
  expenseId: string;
  redisKey: string;
  message: string;
}

// POST /api/expenses/process
interface ProcessExpenseRequest {
  expenseId: string;
  redisKey: string;
  userId: string;
  department: string;
  userEdits?: Partial<ExtractedReceiptData>;
}

interface ProcessExpenseResponse extends ExpenseDecision {}

// GET /api/expenses/:id
interface GetExpenseResponse {
  expense: ExpenseDecision;
  receiptUrl?: string;
}

// GET /api/policies
interface GetPoliciesResponse {
  policies: ExpensePolicy[];
}
```

## Data Models

### Redis Schema

```typescript
// Key: expense:{expenseId}:receipt
interface RedisReceiptData {
  imageBuffer: Buffer;
  contentType: string;
  uploadedAt: Date;
  userId: string;
}

// Key: expense:{expenseId}:metadata
interface RedisExpenseMetadata {
  expenseId: string;
  userId: string;
  department: string;
  status: 'PROCESSING' | 'COMPLETED' | 'ERROR';
  extractedData?: ExtractedReceiptData;
  decision?: ExpenseDecision;
  createdAt: Date;
  updatedAt: Date;
}

// TTL: 7 days for all expense-related keys
```

### Sanity Schema

```typescript
// Document Type: expensePolicy
const expensePolicySchema = {
  name: 'expensePolicy',
  type: 'document',
  fields: [
    { name: 'department', type: 'string', validation: Rule => Rule.required() },
    { name: 'category', type: 'string', validation: Rule => Rule.required() },
    { name: 'limit', type: 'number', validation: Rule => Rule.required().min(0) },
    { name: 'autoApproveThreshold', type: 'number', validation: Rule => Rule.required().min(0) },
    { name: 'requiresJustification', type: 'boolean', validation: Rule => Rule.required() },
    { name: 'requiredFields', type: 'array', of: [{ type: 'string' }] },
    { name: 'allowed', type: 'boolean', validation: Rule => Rule.required() },
    { name: 'rejectionMessage', type: 'text' },
    { name: 'version', type: 'number', validation: Rule => Rule.required() },
  ]
};
```

### Skyflow Vault Schema

```typescript
// Vault: claimo_pii
interface SkyflowVaultSchema {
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
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: File format validation
*For any* uploaded file, the system should accept only JPG, PNG, or PDF formats and reject all other formats with an appropriate error message.
**Validates: Requirements 1.1**

### Property 2: Unique expense identifiers
*For any* set of receipt uploads, all generated expense IDs and Redis keys should be unique across the system.
**Validates: Requirements 1.2, 1.3**

### Property 3: Extraction completeness
*For any* receipt processed through the vision API, the extracted data should contain all required fields: vendor, date, totalAmount, tax, items, and confidence scores for each field.
**Validates: Requirements 1.4, 1.5**

### Property 4: Valid expense categorization
*For any* extracted receipt data, the assigned category should be one of the defined ExpenseCategory enum values.
**Validates: Requirements 2.1**

### Property 5: Policy limit validation
*For any* expense amount and policy limit, expenses under the limit should pass validation and expenses over the limit should fail with the correct overage calculation (overage = amount - limit).
**Validates: Requirements 2.3, 2.4**

### Property 6: Validation result structure
*For any* policy validation, the result should include policy citations and required fields list.
**Validates: Requirements 2.5**

### Property 7: PII vaulting completeness
*For any* extracted data containing PII (employee names, client names, or credit card numbers), all PII should be replaced with Skyflow tokens in the stored data, with no original PII values remaining.
**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

### Property 8: PII round-trip consistency
*For any* PII that is vaulted with Skyflow and then retrieved using the token, the retrieved value should match the original value.
**Validates: Requirements 3.5**

### Property 9: Future date fraud detection
*For any* receipt with a date in the future, the fraud detection should flag it as a fraud indicator. For any receipt with a date in the past or present, it should not be flagged for this reason.
**Validates: Requirements 4.1**

### Property 10: Risk score bounds and monotonicity
*For any* fraud analysis result, the risk score should be between 0 and 100 inclusive. Additionally, for any two sets of fraud indicators where set A is a subset of set B (same severity), the risk score for B should be greater than or equal to the risk score for A.
**Validates: Requirements 4.3**

### Property 11: Risk threshold enforcement
*For any* expense with a risk score above 50, the fraud detection recommendation should be REVIEW. For any expense with a risk score of 50 or below with no policy violations, the recommendation should not automatically be REVIEW.
**Validates: Requirements 4.4**

### Property 12: Fraud analysis completeness
*For any* fraud detection result, the response should include all detected fraud indicators and the calculated risk score.
**Validates: Requirements 4.5**

### Property 13: Disallowed category rejection
*For any* expense in a category marked as not allowed in the policy, the system should reject the expense with the configured rejection message.
**Validates: Requirements 5.4**

### Property 14: Policy versioning
*For any* policy update, the version number should increment and the previous version should remain in the audit trail.
**Validates: Requirements 5.5**

### Property 15: Valid decision types
*For any* completed expense processing, the decision should be exactly one of: APPROVED, REJECTED, or NEEDS_REVIEW.
**Validates: Requirements 6.1**

### Property 16: Decision response completeness
*For any* expense decision, the response should include agent reasoning with step-by-step explanations, tool names, and sponsor service identifiers for each step.
**Validates: Requirements 6.2, 6.5**

### Property 17: Rejection reasoning
*For any* REJECTED decision, the response should include specific policy citations explaining the rejection reason.
**Validates: Requirements 6.3**

### Property 18: Review flag reasoning
*For any* NEEDS_REVIEW decision, the response should list all fraud indicators and policy violations that triggered the review flag.
**Validates: Requirements 6.4**

### Property 19: Auto-approval logic
*For any* expense where the amount is below the auto-approve threshold and all policies are satisfied, the decision should be APPROVED.
**Validates: Requirements 7.1**

### Property 20: Policy violation rejection
*For any* expense that violates a policy rule, the decision should be REJECTED and include the specific violation reason.
**Validates: Requirements 7.2**

### Property 21: Review flag logic
*For any* expense with fraud indicators or that exceeds limits, the decision should be NEEDS_REVIEW (unless it should be outright rejected).
**Validates: Requirements 7.3**

### Property 22: Approval confirmation display
*For any* APPROVED decision, the displayed result should include the approved amount and category.
**Validates: Requirements 7.5**

### Property 23: PII detection triggers vaulting
*For any* extracted data containing PII fields, the vault_sensitive_data tool should be invoked before storing the data.
**Validates: Requirements 8.4**

### Property 24: Extracted data editability
*For any* extracted receipt data, all fields should be editable in the UI before submission.
**Validates: Requirements 9.1**

### Property 25: Required field enforcement
*For any* policy-required fields that are empty, the system should prevent submission until those fields are completed.
**Validates: Requirements 9.2**

### Property 26: Justification field display
*For any* policy that requires justification, the UI should display a text input field for explanation.
**Validates: Requirements 9.3**

### Property 27: Edit validation
*For any* user-edited data, validation should occur before submission is allowed.
**Validates: Requirements 9.4**

### Property 28: Edit incorporation
*For any* expense submission with user edits, the final processed data should reflect those edits.
**Validates: Requirements 9.5**

### Property 29: Tool failure logging
*For any* agent tool invocation that fails, the error log should contain the tool name, input parameters, and error message.
**Validates: Requirements 10.1**

### Property 30: Low confidence flagging
*For any* vision API result with confidence scores below a threshold (e.g., 0.7), the expense should be flagged for manual data entry.
**Validates: Requirements 10.2**

### Property 31: Redis retry logic
*For any* Redis operation failure, the system should retry exactly 3 times before returning an error to the user.
**Validates: Requirements 10.3**

## Error Handling

### Error Categories

1. **External Service Failures**
   - Claude Vision API errors
   - Redis connection/operation failures
   - Sanity CMS unavailability
   - Skyflow tokenization failures

2. **Validation Errors**
   - Invalid file formats
   - Missing required fields
   - Policy violations
   - Invalid data formats

3. **Processing Errors**
   - Low confidence OCR results
   - Fraud detection anomalies
   - Agent tool execution failures

### Error Handling Strategy

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
    retryable: boolean;
  };
  timestamp: Date;
}

// Error codes
enum ErrorCode {
  INVALID_FILE_FORMAT = 'INVALID_FILE_FORMAT',
  REDIS_FAILURE = 'REDIS_FAILURE',
  VISION_API_ERROR = 'VISION_API_ERROR',
  POLICY_UNAVAILABLE = 'POLICY_UNAVAILABLE',
  SKYFLOW_ERROR = 'SKYFLOW_ERROR',
  LOW_CONFIDENCE = 'LOW_CONFIDENCE',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AGENT_TOOL_FAILURE = 'AGENT_TOOL_FAILURE',
}
```

### Retry Strategy

- **Redis operations**: 3 retries with exponential backoff (100ms, 200ms, 400ms)
- **Sanity CMS queries**: 2 retries with 500ms delay
- **Skyflow tokenization**: 2 retries with 1s delay
- **Claude Vision API**: No automatic retry (expensive), flag for manual review

### Logging

All errors should be logged with:
- Timestamp
- Error code and message
- Tool/service that failed
- Input parameters (sanitized of PII)
- Stack trace
- User ID and expense ID for tracing

## Testing Strategy

### Unit Testing

Unit tests will verify specific examples and edge cases:

- **File upload validation**: Test each supported format (JPG, PNG, PDF) and unsupported formats
- **Policy validation logic**: Test boundary conditions (exactly at limit, just over, just under)
- **Risk score calculation**: Test with 0 indicators, 1 indicator, multiple indicators
- **Decision logic**: Test each decision path (APPROVED, REJECTED, NEEDS_REVIEW)
- **Error handling**: Test each error code path and retry logic
- **Data structure validation**: Test that responses contain required fields

### Property-Based Testing

We will use **fast-check** (for TypeScript/JavaScript) as our property-based testing library. Each property test will run a minimum of 100 iterations to ensure comprehensive coverage.

Property-based tests will verify universal properties across all inputs:

- **Property 1-31**: Each correctness property listed above will be implemented as a property-based test
- Each test will be tagged with: `**Feature: claimo-expense-agent, Property {number}: {property_text}**`
- Each test will explicitly reference the correctness property from this design document
- Tests will use generators to create random valid inputs (receipts, policies, amounts, dates, etc.)
- Tests will verify the property holds across all generated inputs

Example property test structure:

```typescript
import fc from 'fast-check';

// **Feature: claimo-expense-agent, Property 1: File format validation**
test('Property 1: File format validation', () => {
  fc.assert(
    fc.property(
      fc.oneof(
        fc.constant('jpg'),
        fc.constant('png'),
        fc.constant('pdf'),
        fc.string().filter(s => !['jpg', 'png', 'pdf'].includes(s))
      ),
      (format) => {
        const isValid = ['jpg', 'png', 'pdf'].includes(format);
        const result = validateFileFormat(format);
        return result.accepted === isValid;
      }
    ),
    { numRuns: 100 }
  );
});
```

### Integration Testing

Integration tests will verify the agent workflow:

- End-to-end expense processing with all four sponsor services
- Agent tool orchestration and sequencing
- Policy updates in Sanity reflecting in validation
- PII vaulting and retrieval round-trips
- Error propagation through the agent workflow

### Test Data Generators

For property-based testing, we'll create generators for:

- **Receipt images**: Mock image buffers with various formats
- **Extracted data**: Random vendor names, dates, amounts, items
- **Policies**: Random limits, thresholds, categories, departments
- **Fraud indicators**: Random combinations of indicator types and severities
- **User edits**: Random modifications to extracted fields

