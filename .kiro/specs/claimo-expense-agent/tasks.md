# Implementation Plan

- [x] 1. Set up project structure and dependencies
  - Initialize Next.js 14 project with TypeScript
  - Install dependencies: Anthropic SDK, Redis client (Upstash), Sanity client, Skyflow SDK, fast-check
  - Configure environment variables for all four sponsor services
  - Set up TypeScript configuration with strict mode
  - _Requirements: All_

- [x] 2. Implement core data models and types
  - [x] 2.1 Create TypeScript interfaces for all data models
    - Define ExtractedReceiptData, ExpensePolicy, ExpenseDecision, AgentReasoning interfaces
    - Define FraudAnalysisResult, PolicyValidationResult, and related types
    - Create ExpenseCategory enum and other enums
    - _Requirements: 1.4, 1.5, 2.1, 4.3, 6.1, 6.2_
  
  - [ ]* 2.2 Write property test for data model structure
    - **Property 3: Extraction completeness**
    - **Validates: Requirements 1.4, 1.5**
  
  - [ ]* 2.3 Write property test for valid categorization
    - **Property 4: Valid expense categorization**
    - **Validates: Requirements 2.1**

- [x] 3. Implement Redis storage layer
  - [x] 3.1 Create Redis client wrapper with connection management
    - Implement connection to Upstash Redis
    - Create helper functions for storing and retrieving receipt images
    - Implement TTL management (7 days)
    - _Requirements: 1.2, 1.3_
  
  - [x] 3.2 Implement expense metadata storage functions
    - Create functions to store and retrieve expense metadata
    - Implement unique ID generation for expenses and Redis keys
    - _Requirements: 1.2, 1.3_
  
  - [ ]* 3.3 Write property test for unique identifiers
    - **Property 2: Unique expense identifiers**
    - **Validates: Requirements 1.2, 1.3**
  
  - [x] 3.4 Implement retry logic for Redis operations
    - Add exponential backoff retry mechanism (3 attempts)
    - Implement error handling and logging
    - _Requirements: 10.3_
  
  - [ ]* 3.5 Write property test for Redis retry logic
    - **Property 31: Redis retry logic**
    - **Validates: Requirements 10.3**

- [x] 4. Implement Sanity CMS integration
  - [x] 4.1 Create Sanity schema for expense policies
    - Define expensePolicy document type with all required fields
    - Set up validation rules in schema
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [x] 4.2 Implement Sanity client wrapper
    - Create functions to query policies by category and department
    - Implement policy versioning and audit trail
    - Add error handling for CMS unavailability
    - _Requirements: 2.2, 5.2, 5.3, 5.5, 10.4_
  
  - [ ]* 4.3 Write property test for policy versioning
    - **Property 14: Policy versioning**
    - **Validates: Requirements 5.5**

- [x] 5. Implement Skyflow PII vaulting
  - [x] 5.1 Create Skyflow client wrapper
    - Initialize Skyflow SDK with vault configuration
    - Define vault schema for employee_names, client_names, credit_cards tables
    - _Requirements: 3.1, 3.2, 3.3_
  
  - [x] 5.2 Implement PII detection and vaulting functions
    - Create function to detect PII in extracted data (names, credit cards)
    - Implement vaulting function that replaces PII with tokens
    - Implement retrieval function to get original values from tokens
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  
  - [ ]* 5.3 Write property test for PII vaulting completeness
    - **Property 7: PII vaulting completeness**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4**
  
  - [ ]* 5.4 Write property test for PII round-trip consistency
    - **Property 8: PII round-trip consistency**
    - **Validates: Requirements 3.5**
  
  - [x] 5.5 Add error handling for Skyflow failures
    - Implement retry logic (2 attempts with 1s delay)
    - Block submission on tokenization failure
    - _Requirements: 10.5_

- [x] 6. Implement policy validation engine
  - [x] 6.1 Create policy validation functions
    - Implement amount limit checking with overage calculation
    - Implement required fields validation
    - Implement category allowance checking
    - _Requirements: 2.3, 2.4, 5.4_
  
  - [ ]* 6.2 Write property test for policy limit validation
    - **Property 5: Policy limit validation**
    - **Validates: Requirements 2.3, 2.4**
  
  - [ ]* 6.3 Write property test for disallowed category rejection
    - **Property 13: Disallowed category rejection**
    - **Validates: Requirements 5.4**
  
  - [x] 6.4 Implement validation result formatting
    - Create function to format validation results with policy citations
    - Include required fields list in results
    - _Requirements: 2.5_
  
  - [ ]* 6.5 Write property test for validation result structure
    - **Property 6: Validation result structure**
    - **Validates: Requirements 2.5**

- [x] 7. Implement fraud detection engine
  - [x] 7.1 Create fraud detection functions
    - Implement future date detection
    - Implement unusual amount detection (compare against vendor type baseline)
    - Create risk score calculation algorithm
    - _Requirements: 4.1, 4.2, 4.3_
  
  - [ ]* 7.2 Write property test for future date fraud detection
    - **Property 9: Future date fraud detection**
    - **Validates: Requirements 4.1**
  
  - [ ]* 7.3 Write property test for risk score bounds and monotonicity
    - **Property 10: Risk score bounds and monotonicity**
    - **Validates: Requirements 4.3**
  
  - [x] 7.4 Implement fraud analysis result formatting
    - Create function to format fraud indicators and risk score
    - Implement recommendation logic based on risk threshold (>50 = REVIEW)
    - _Requirements: 4.4, 4.5_
  
  - [ ]* 7.5 Write property test for risk threshold enforcement
    - **Property 11: Risk threshold enforcement**
    - **Validates: Requirements 4.4**
  
  - [ ]* 7.6 Write property test for fraud analysis completeness
    - **Property 12: Fraud analysis completeness**
    - **Validates: Requirements 4.5**

- [x] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement agent tools
  - [x] 9.1 Create base AgentTool interface and registry
    - Define AgentTool interface with name, description, inputSchema, execute
    - Create tool registry for managing available tools
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [x] 9.2 Implement analyze_receipt_image tool
    - Integrate Claude Vision API for OCR
    - Parse vision response into ExtractedReceiptData structure
    - Include confidence scores for each field
    - Handle low confidence scores by flagging for manual entry
    - _Requirements: 1.4, 1.5, 10.2_
  
  - [ ]* 9.3 Write property test for extraction completeness
    - **Property 3: Extraction completeness**
    - **Validates: Requirements 1.4, 1.5**
  
  - [ ]* 9.4 Write property test for low confidence flagging
    - **Property 30: Low confidence flagging**
    - **Validates: Requirements 10.2**
  
  - [x] 9.5 Implement store_in_redis tool
    - Use Redis client wrapper to store receipt images
    - Return success status and Redis key
    - _Requirements: 1.2, 8.2_
  
  - [x] 9.6 Implement fetch_company_policy tool
    - Use Sanity client to query policies
    - Handle CMS unavailability with user-friendly error
    - _Requirements: 2.2, 8.3, 10.4_
  
  - [x] 9.7 Implement vault_sensitive_data tool
    - Use Skyflow client to tokenize PII
    - Return mapping of original fields to tokens
    - _Requirements: 3.1, 3.2, 3.3, 8.4_
  
  - [ ]* 9.8 Write property test for PII detection triggers vaulting
    - **Property 23: PII detection triggers vaulting**
    - **Validates: Requirements 8.4**
  
  - [x] 9.9 Implement detect_fraud_patterns tool
    - Use fraud detection engine to analyze expense
    - Return fraud indicators and risk score
    - _Requirements: 4.1, 4.2, 4.3, 8.5_
  
  - [x] 9.10 Add error logging for all tool failures
    - Log tool name, input parameters (sanitized), and error message
    - _Requirements: 10.1_
  
  - [ ]* 9.11 Write property test for tool failure logging
    - **Property 29: Tool failure logging**
    - **Validates: Requirements 10.1**

- [x] 10. Implement expense agent core
  - [x] 10.1 Create ExpenseAgent class with Anthropic SDK integration
    - Initialize Claude client with tool definitions
    - Implement processExpense main orchestration method
    - _Requirements: 6.1, 6.2, 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [x] 10.2 Implement agent reasoning tracking
    - Track each tool invocation with step number, action, tool, sponsor
    - Store reasoning steps for inclusion in final decision
    - _Requirements: 6.2, 6.5_
  
  - [ ]* 10.3 Write property test for decision response completeness
    - **Property 16: Decision response completeness**
    - **Validates: Requirements 6.2, 6.5**
  
  - [x] 10.3 Implement decision logic
    - Implement auto-approval logic (below threshold + compliant)
    - Implement rejection logic (policy violations)
    - Implement review logic (fraud indicators or exceeds limits)
    - _Requirements: 7.1, 7.2, 7.3_
  
  - [ ]* 10.4 Write property test for auto-approval logic
    - **Property 19: Auto-approval logic**
    - **Validates: Requirements 7.1**
  
  - [ ]* 10.5 Write property test for policy violation rejection
    - **Property 20: Policy violation rejection**
    - **Validates: Requirements 7.2**
  
  - [ ]* 10.6 Write property test for review flag logic
    - **Property 21: Review flag logic**
    - **Validates: Requirements 7.3**
  
  - [x] 10.7 Implement decision response formatting
    - Include policy citations for rejections
    - Include fraud indicators for review flags
    - Include approved amount and category for approvals
    - _Requirements: 6.3, 6.4, 7.5_
  
  - [ ]* 10.8 Write property test for valid decision types
    - **Property 15: Valid decision types**
    - **Validates: Requirements 6.1**
  
  - [ ]* 10.9 Write property test for rejection reasoning
    - **Property 17: Rejection reasoning**
    - **Validates: Requirements 6.3**
  
  - [ ]* 10.10 Write property test for review flag reasoning
    - **Property 18: Review flag reasoning**
    - **Validates: Requirements 6.4**
  
  - [ ]* 10.11 Write property test for approval confirmation display
    - **Property 22: Approval confirmation display**
    - **Validates: Requirements 7.5**

- [x] 11. Implement API endpoints
  - [x] 11.1 Create POST /api/expenses/upload endpoint
    - Accept file upload (JPG, PNG, PDF)
    - Validate file format
    - Store in Redis and return expense ID
    - _Requirements: 1.1, 1.2, 1.3_
  
  - [ ]* 11.2 Write property test for file format validation
    - **Property 1: File format validation**
    - **Validates: Requirements 1.1**
  
  - [x] 11.3 Create POST /api/expenses/process endpoint
    - Accept expense ID and optional user edits
    - Invoke ExpenseAgent.processExpense
    - Return ExpenseDecision with reasoning
    - _Requirements: 6.1, 6.2, 9.5_
  
  - [ ]* 11.4 Write property test for edit incorporation
    - **Property 28: Edit incorporation**
    - **Validates: Requirements 9.5**
  
  - [x] 11.5 Create GET /api/expenses/:id endpoint
    - Retrieve expense decision from Redis
    - Return expense details and receipt URL
    - _Requirements: 6.1, 6.2_
  
  - [x] 11.6 Create GET /api/policies endpoint
    - Retrieve all policies from Sanity
    - Return formatted policy list
    - _Requirements: 5.1_

- [x] 12. Implement frontend components
  - [x] 12.1 Create receipt upload component
    - File input with drag-and-drop support
    - Format validation on client side
    - Upload progress indicator
    - _Requirements: 1.1_
  
  - [x] 12.2 Create extracted data review form
    - Display all extracted fields in editable inputs
    - Mark required fields based on policy
    - Show justification field when policy requires it
    - Validate edited values before submission
    - _Requirements: 9.1, 9.2, 9.3, 9.4_
  
  - [ ]* 12.3 Write property test for extracted data editability
    - **Property 24: Extracted data editability**
    - **Validates: Requirements 9.1**
  
  - [ ]* 12.4 Write property test for required field enforcement
    - **Property 25: Required field enforcement**
    - **Validates: Requirements 9.2**
  
  - [ ]* 12.5 Write property test for justification field display
    - **Property 26: Justification field display**
    - **Validates: Requirements 9.3**
  
  - [ ]* 12.6 Write property test for edit validation
    - **Property 27: Edit validation**
    - **Validates: Requirements 9.4**
  
  - [x] 12.7 Create decision display component
    - Show decision (APPROVED/REJECTED/NEEDS_REVIEW) with visual styling
    - Display agent reasoning steps with tool and sponsor info
    - Show policy citations for rejections
    - Show fraud indicators for review flags
    - Show confirmation with amount and category for approvals
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.5_

- [x] 13. Implement error handling and logging
  - [x] 13.1 Create centralized error handling middleware
    - Define ErrorResponse interface and ErrorCode enum
    - Implement error formatting with user-friendly messages
    - Add retryable flag to error responses
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  
  - [x] 13.2 Set up logging infrastructure
    - Configure logging with timestamp, error code, tool/service, parameters
    - Sanitize PII from logs
    - Include user ID and expense ID for tracing
    - _Requirements: 10.1_

- [x] 14. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

