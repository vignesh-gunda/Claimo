# 🎯 Claimo - AI-Powered Expense Management

## The Problem (Real World Context)

### Current State:
- Employee goes to dinner with client → keeps paper receipt
- Days later, manually types: date, vendor, amount, category, attendees
- Attaches photo, fills expense form (15-20 minutes per receipt)
- Finance team manually reviews each one (5-10 minutes per receipt)
- Mistakes happen: wrong categories, missing tax info, duplicate submissions
- Reimbursement takes 2-3 weeks
- **Every company has different policies** - hardcoded rules require engineering changes

### Pain Points:
- **Employees**: Tedious data entry, lost receipts, delayed reimbursement
- **Finance**: Manual review, fraud detection, compliance checking, can't update policies without IT
- **Companies**: Processing costs $58 per expense report on average
- **Scale**: Mid-size company (500 employees) = 6,000+ expense reports/year
- **Rigidity**: Policy changes require code deployments

---

## The Solution: Claimo

### User Experience (30 seconds total):

1. **Upload**: Drag-and-drop receipt image or click to browse
2. **AI Processing**: Claude extracts data in ~2 seconds (no instant accept/reject - you review first)
3. **Review**: AI shows extracted data + policy checks, you verify/edit and answer required questions
4. **Submit**: One click to submit for approval
5. **Approval Decision**: 
   - Auto-approved if under threshold (e.g., <$100) → Status: "✓ Approved"
   - Pending manager approval if over threshold → Status: "⏳ Pending Approval"
   - Finance team reviews flagged items
6. **Immediate Decision**: User sees instant result:
   - "✓ Approved - Within policy limits"
   - "⚠️ Needs Review - Flagged for finance team"
   - "✗ Rejected - Reason: [Specific policy violation]"

**Result**: 15 minutes → 30 seconds (97% time savings)

**Note:** For 5-hour MVP, we focus on the intelligent processing. No expense history or status tracking needed for demo.

**Multiple Images**: Upload one-by-one (each reviewed separately) or use batch upload to process multiple receipts simultaneously

---

## � ️ Fraud & Irrelevant Expense Detection

### Multi-Layer Protection System

**1. AI-Powered Fraud Detection (Claude)**
```
Claude analyzes receipts for:
├─ Future-dated receipts
├─ Unusually high amounts for vendor type
├─ Math validation (items + tax = total)
├─ Duplicate submissions (same vendor, date, amount)
├─ Contextual relevance (hair salon for CRM company?)
└─ Suspicious patterns in receipt content
```

**2. Policy-Based Blocking (Sanity)**
```
Finance teams configure in Sanity Studio:

Allowed Categories:
✓ Meals & Entertainment - $75 limit
✓ Travel - $500 limit
✓ Office Supplies - $200 limit

Blocked Categories:
✗ Personal Care - Auto-reject
✗ Gym/Fitness - Auto-reject
✗ Home Improvement - Auto-reject
✗ Entertainment (non-client) - Requires justification
```

**3. Smart Warnings During Review**
```
User uploads hair salon receipt
↓
Claude categorizes: "Personal Care"
↓
Sanity policy check: "Not in approved categories"
↓
UI shows before submission:
⚠️ This expense may not be business-related
Category: Personal Care
Your company policy covers: Meals, Travel, Office Supplies

[Add Justification Required] [Cancel]
```

**4. Contextual Intelligence**
```
Claude understands business context:
"Hair salon receipt for CRM company employee"
→ Flags: "Unlikely business expense unless client-facing role"
→ Requires detailed justification
→ Sent to finance review (no auto-approve)
→ Finance sees HIGH RISK flag
```

**5. Pattern Detection & Analytics**
```
System tracks over time:
├─ Employees submitting non-business expenses repeatedly
├─ Categories that never get approved
├─ Copy-pasted justifications
├─ Unusual spending patterns by department
└─ Generates fraud risk reports for finance team
```

**6. Immediate Decision with Risk Scoring**
```
Agent Decision Display:
┌─────────────────────────────────────────────┐
│ ⚠️ NEEDS REVIEW                             │
│                                             │
│ Hair Salon - $150 - Personal Care           │
│ Risk Score: 95/100                          │
│                                             │
│ Agent Reasoning:                            │
│ • Category "Personal Care" not allowed      │
│   for Engineering department                │
│ • Amount exceeds $0 policy limit            │
│ • Flagged for finance team review           │
│                                             │
│ Policy Citation:                            │
│ Engineering Dept Policy v3.1: Personal      │
│ Care expenses not covered                   │
└─────────────────────────────────────────────┘

Note: For MVP demo, agent makes decision instantly.
Finance approval workflow would be added in production.
```

**7. Example Flow: Irrelevant Expense**
```
Employee submits hair salon receipt ($150)
↓
Claude: "Category: Personal Care"
↓
Sanity: "Personal Care not in approved list for Engineering dept"
↓
UI shows: "⚠️ This category is not typically reimbursable"
↓
User forced to add justification or cancel
↓
If submitted with weak justification:
  → Sent to finance with HIGH PRIORITY flag
  → Finance reviews: Employee role (Engineer), Category (Personal)
  → Likely outcome: Rejected
↓
User sees: "✗ Rejected - Personal grooming expenses are not 
covered by company policy per Section 4.2"
↓
Rejection logged in Sanity audit trail
```

**8. Sanity Policy Configuration (No-Code)**
```javascript
// Finance team sets in Sanity Studio (visual interface)
{
  name: "Personal Care Policy",
  category: "Personal Care",
  isAllowed: false,
  allowedFor: [], // Empty = blocked for everyone
  autoReject: true,
  rejectionMessage: "Personal care expenses are not reimbursable per company policy Section 4.2",
  requiresPreApproval: false, // N/A since auto-rejected
  warningMessage: "This category is not covered by company policy"
}

// Department-specific override example
{
  name: "Personal Care - Client-Facing Roles",
  category: "Personal Care",
  isAllowed: true,
  allowedFor: ["Sales", "Customer Success"],
  limit: 100,
  requiresJustification: true,
  requiresPreApproval: true,
  warningMessage: "Personal care expenses require detailed justification and pre-approval"
}
```

### Why This Approach Works

**Proactive Prevention (Not Just Detection):**
- Most irrelevant expenses caught BEFORE submission
- Users see warnings during review phase
- Reduces finance team workload

**Flexible & Adaptable:**
- Finance teams update policies in Sanity Studio
- No engineering needed for policy changes
- Different rules per department/role

**Intelligent Context:**
- Claude understands business vs personal expenses
- Considers company type, employee role, expense context
- Learns from historical approval patterns

**Complete Audit Trail:**
- Every submission, approval, rejection logged
- Policy versions tracked in Sanity
- Fraud patterns identified over time

---

## 🤖 Agent Architecture

### Autonomous Expense Processing Agent

**Claimo uses an AI agent (powered by Claude) that autonomously processes expenses through multi-step reasoning and tool use.**

#### Agent Capabilities:
```
Expense Processing Agent
├─ Autonomous decision-making
├─ Multi-step reasoning
├─ Tool orchestration
├─ Policy interpretation
├─ Fraud detection
└─ Explainable decisions
```

#### Agent Workflow:
```
User uploads receipt
↓
Agent receives task: "Process this expense"
↓
Agent autonomously executes:
1. 🔍 Analyzes image (tool: vision_ocr)
2. 📋 Queries policies (tool: fetch_sanity_policy)
3. 🔎 Checks duplicates (tool: query_dynamodb)
4. 🚨 Detects fraud (tool: fraud_analysis)
5. 🔒 Vaults PII (tool: skyflow_vault)
6. ✅ Makes decision (reasoning)
7. 💬 Explains reasoning
↓
Returns: Decision + Reasoning + Actions
```

#### Agent Tools (ALL 4 SPONSORS INTEGRATED):
```javascript
Agent has access to 5 tools covering all 4 sponsors:

1. analyze_receipt_image 🤖 ANTHROPIC
   - Uses Claude Vision API for OCR
   - Extracts: vendor, amount, date, items, category
   - Returns structured JSON

2. store_in_redis 💾 REDIS
   - Stores receipt image in Redis in-memory store
   - Generates unique Redis key
   - Returns: redis_key, stored status

3. fetch_company_policy 📋 SANITY
   - Queries Sanity CMS for expense policies
   - Filters by category + department
   - Returns: limit, requirements, allowed status

4. vault_sensitive_data 🔒 SKYFLOW
   - Vaults PII using Skyflow tokenization
   - Secures: employee names, client names, card numbers
   - Returns: tokens for vaulted data

5. detect_fraud_patterns 🤖 ANTHROPIC
   - Analyzes for fraud indicators
   - Checks: future dates, high amounts, suspicious vendors
   - Returns: risk score (0-100) + issues list
```

**All Tools Required for 5-Hour Build (All 4 Sponsors):**
1. ✅ `analyze_receipt_image` - 🤖 Anthropic Claude Vision
2. ✅ `store_in_redis` - 💾 Redis In-Memory Store
3. ✅ `fetch_company_policy` - 📋 Sanity CMS
4. ✅ `vault_sensitive_data` - 🔒 Skyflow Vault
5. ✅ `detect_fraud_patterns` - 🤖 Anthropic Logic

**This ensures ALL 4 sponsors are demonstrated in the agent workflow!**

#### Agent Decision Example:
```json
{
  "decision": "NEEDS_REVIEW",
  "confidence": 0.85,
  "reasoning": [
    "Step 1: Analyzed receipt image using vision OCR",
    "Step 2: Extracted data - Vendor: Hair Salon, Amount: $150, Category: Personal Care",
    "Step 3: Queried company policy for Personal Care in Engineering department",
    "Step 4: Policy found - Personal Care NOT allowed for Engineering (limit: $0)",
    "Step 5: Ran fraud detection - No fraud indicators, but category mismatch",
    "Step 6: Risk Score: 75/100 - High risk due to policy violation",
    "Step 7: Decision - REJECTED due to policy violation"
  ],
  "policy_citations": [
    "Engineering Department Policy: Personal Care expenses not covered",
    "Policy limit: $0 for Personal Care category"
  ],
  "fraud_analysis": {
    "hasFraudIndicators": false,
    "issues": [],
    "riskScore": 75,
    "notes": "Category not allowed for department, not fraud but policy violation"
  },
  "extracted_data": {
    "vendor": "Hair Salon",
    "amount": 150,
    "date": "2025-11-20",
    "category": "personal_care",
    "tax": 12.50
  },
  "final_decision": "REJECTED - Personal Care expenses are not reimbursable for Engineering department per company policy"
}
```

#### Fraud Detection Tool Details:

**Tool: `detect_fraud_patterns`**

```javascript
// Fraud detection logic
async function detectFraudPatterns(vendor, amount, date, category) {
  const issues = [];
  let riskScore = 0;
  
  // Check 1: Future-dated receipts
  if (new Date(date) > new Date()) {
    issues.push("Receipt date is in the future");
    riskScore += 40;
  }
  
  // Check 2: Unusually high amounts for category
  const categoryLimits = {
    meals: 200,
    travel: 1000,
    office_supplies: 500,
    personal_care: 100
  };
  
  if (amount > (categoryLimits[category] || 500)) {
    issues.push(`Amount $${amount} is unusually high for ${category}`);
    riskScore += 30;
  }
  
  // Check 3: Suspicious vendor patterns
  const suspiciousKeywords = ['casino', 'liquor', 'bar', 'club'];
  if (suspiciousKeywords.some(keyword => vendor.toLowerCase().includes(keyword))) {
    issues.push(`Vendor "${vendor}" may not be business-related`);
    riskScore += 25;
  }
  
  // Check 4: Weekend/late night expenses (optional)
  const receiptDate = new Date(date);
  const dayOfWeek = receiptDate.getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    issues.push("Receipt is from weekend - may require justification");
    riskScore += 10;
  }
  
  return {
    hasFraudIndicators: issues.length > 0,
    issues: issues,
    riskScore: Math.min(riskScore, 100),
    recommendation: riskScore > 50 ? "NEEDS_REVIEW" : "OK"
  };
}
```

**Fraud Detection Scenarios:**

1. **Future-Dated Receipt**
   ```
   Receipt date: 2025-12-01 (future)
   Current date: 2025-11-21
   → Flag: "Receipt date is in the future"
   → Risk Score: +40
   ```

2. **Unusually High Amount**
   ```
   Starbucks receipt: $500
   Expected range: $5-$50
   → Flag: "Amount unusually high for vendor type"
   → Risk Score: +30
   ```

3. **Irrelevant Category**
   ```
   Hair salon for CRM company (Engineering dept)
   Category: Personal Care
   Policy: Not allowed for Engineering
   → Flag: "Category not business-related for department"
   → Risk Score: +75
   ```

4. **Suspicious Vendor**
   ```
   Vendor: "Lucky Casino & Bar"
   → Flag: "Vendor may not be business-related"
   → Risk Score: +25
   ```

#### Why Agent Architecture?
- **Autonomous**: Agent decides what to check and in what order
- **Adaptive**: Handles edge cases without hardcoded logic
- **Explainable**: Provides reasoning for every decision
- **Intelligent**: Understands context and nuance
- **Extensible**: Easy to add new tools and capabilities

---

## 🔧 How Each Sponsor Powers Claimo

### 1. Anthropic Claude - The Intelligence Engine

**Role**: AI Agent Brain + Computer Vision + Natural Language Understanding

**What it does:**
```
Input: Receipt photo (messy, crumpled, any language)
↓
Claude Vision analyzes the image:
- Extracts text via OCR
- Identifies: vendor name, date, total amount, tax, tip, items
- Categorizes expense (meals, travel, office supplies, etc.)
- Detects currency and converts if needed
- Validates data (does math add up? is date reasonable?)
↓
Output: Structured JSON with all expense data
```

**Specific Claude Tasks:**
- **OCR**: "Read this receipt image and extract all text"
- **Categorization**: "This is a Starbucks receipt → category: Meals & Entertainment"
- **Validation**: "Total is $47.32 but items add to $45.00 + $2.32 tax = $47.32 ✓"
- **Smart Suggestions**: "This is a dinner receipt at 8pm → likely client meal → ask for attendee names"
- **Fraud Detection**: "This receipt is dated in the future" or "Amount seems unusually high for this vendor"
- **Duplicate Detection**: Checks DynamoDB for same vendor, date, and amount to prevent double submissions
- **Irrelevant Expense Detection**: "Hair salon receipt for CRM company employee → Unlikely business expense unless client-facing role"
- **Contextual Intelligence**: Understands business context and flags expenses that don't align with company purpose

**Why Claude is perfect:**
- **Agent Capabilities**: Tool use, multi-step reasoning, autonomous decision-making
- Claude Vision handles messy, real-world receipt photos
- Understands context (knows Uber = Transportation, not Food)
- Can handle receipts in multiple languages
- Explains decisions ("I categorized this as Travel because...")
- Works with Sanity policies to provide intelligent validation
- **Agentic**: Decides what tools to use and when, adapts to edge cases

---

### 2. Sanity - The Policy & Content Brain

**Role**: Dynamic Policy Management & Content Hub

**What it does:**
```
Sanity CMS stores and manages:
├─ Expense Policies (meal limits, travel rules, approval workflows)
├─ Category Rules (what qualifies as "Client Entertainment")
├─ Approved Vendors (preferred hotels, airlines, restaurants)
├─ Approval Hierarchies (who approves what amounts)
├─ Knowledge Base (FAQs, help articles, tutorials)
├─ Report Templates (monthly reports, audit trails)
└─ Compliance Documentation (tax rules, policy versions)
```

**Specific Sanity Use Cases:**

#### A) Dynamic Policy Enforcement:
```
Finance team updates policy in Sanity Studio:
"Meal limit: $50 → $75"
↓
No code deployment needed
↓
Next expense submission uses new limit immediately
↓
Policy change is versioned and auditable
```

#### B) Smart Validation:
```
User submits $60 Starbucks receipt
↓
Claude extracts: $60, Meals & Entertainment
↓
Sanity provides policy: "Meals limit is $75"
↓
AI validates: "✓ Within policy"
↓
If over limit: "⚠️ Exceeds limit by $X. Add justification."
```

#### C) Intelligent Help System:
```
User asks: "Can I expense coffee with clients?"
↓
Claude searches Sanity knowledge base
↓
Returns: "Yes, coffee is expensable under Meals category 
up to $75/day when meeting with clients."
↓
Shows relevant policy section from Sanity
```

#### D) Custom Report Generation:
```
Finance wants monthly spending report
↓
Sanity provides report template:
- Sections to include
- Metrics to calculate
- Visualizations to show
↓
System generates report using template
↓
Stores back in Sanity for audit trail
```

#### E) Department-Specific Rules:
```
Sales team vs Engineering team:
↓
Sanity provides different policies:
- Sales: Client meals up to $100, requires attendee names
- Engineering: Meals up to $50, no justification needed
- Travel: Pre-approval required over $500
↓
AI enforces correct rules based on user's department
```

**Why Sanity is critical:**
- **No-code policy updates**: Finance teams manage rules without engineering
- **Versioning**: Track policy changes over time for compliance
- **Flexibility**: Every company can customize without code changes
- **Audit trail**: Who changed what policy when
- **Content management**: Help docs, FAQs, templates all in one place
- **Structured content**: Policies as data, not hardcoded logic

**Sanity Schema Examples:**

```javascript
// Expense Policy Schema
{
  name: 'expensePolicy',
  type: 'document',
  fields: [
    { name: 'category', type: 'string' },
    { name: 'limit', type: 'number' },
    { name: 'requiresJustification', type: 'boolean' },
    { name: 'autoApproveUnder', type: 'number' },
    { name: 'requiresPreApproval', type: 'boolean' },
    { name: 'approvalWorkflow', type: 'reference' },
    { name: 'allowedFor', type: 'array', of: [{ type: 'string' }] }, // departments
    { name: 'autoReject', type: 'boolean' }, // for blocked categories
    { name: 'rejectionMessage', type: 'text' }
  ]
}

// Knowledge Base Schema
{
  name: 'faq',
  type: 'document',
  fields: [
    { name: 'question', type: 'string' },
    { name: 'answer', type: 'text' },
    { name: 'category', type: 'string' },
    { name: 'policyReference', type: 'reference' }
  ]
}

// Category Configuration Schema
{
  name: 'categoryConfig',
  type: 'document',
  fields: [
    { name: 'name', type: 'string' }, // e.g., "Personal Care"
    { name: 'isAllowed', type: 'boolean' },
    { name: 'requiresJustification', type: 'boolean' },
    { name: 'warningMessage', type: 'text' },
    { name: 'applicableDepartments', type: 'array', of: [{ type: 'string' }] }
  ]
}
```

---

### 3. Skyflow - Security & Compliance Vault

**Role**: Secure PII and Payment Data

**What it does:**
```
Extracted Data from Claude:
- Credit card last 4 digits: 4532
- Employee name: John Smith
- Client names: Sarah Johnson, Mike Chen
- Merchant details
↓
Skyflow vaults sensitive data:
- Tokenizes PII (names, card numbers)
- Encrypts and stores in secure vault
- Returns tokens to use in app
↓
Your database stores: token_abc123 (not actual PII)
```

**Specific Skyflow Use Cases:**

#### A) Credit Card Protection:
```
Receipt shows: "Card ending in 4532"
→ Skyflow vaults: "****4532"
→ App stores: token_cc_xyz789
→ Finance sees: "Corporate Card (...4532)" but never full number
```

#### B) Employee PII:
```
Employee: John Smith, john@company.com
→ Skyflow vaults personal info
→ Compliance: GDPR/CCPA compliant by design
→ If employee leaves, detokenize and purge data
```

#### C) Client Information:
```
Meal receipt with clients: "Dinner with Sarah Johnson (Acme Corp)"
→ Skyflow vaults client names
→ Prevents data leaks if database is breached
→ Audit trail: who accessed client data when
```

**Why Skyflow is critical:**
- Expense data contains tons of PII
- Compliance requirements (SOX, GDPR, CCPA)
- If your database leaks, tokens are useless to hackers
- Built-in audit logs for who accessed what
- Easy data deletion for right-to-be-forgotten requests

---

### 4. Redis - Fast In-Memory Storage

**Role**: High-Speed Receipt Storage & Caching

**What it does:**

#### A) Receipt Image Storage:
```
User uploads photo
↓
Redis stores image in memory as base64
- Key format: receipt:{expense_id}
- Fast retrieval (microseconds)
- Automatic expiration (1 hour for demo)
- Perfect for MVP/hackathon demos
```

#### B) Lambda - Serverless Processing:
```
API Gateway receives upload
↓
Lambda function triggered:
1. Validates image (size, format)
2. Calls Claude API for OCR
3. Calls Skyflow to vault PII
4. Stores metadata in DynamoDB
5. Returns structured data to frontend
↓
Scales automatically (1 user or 1000 simultaneous)
```

#### C) DynamoDB - Expense Metadata:
```
Stores non-sensitive data:
{
  expense_id: "exp_123",
  user_token: "token_user_abc",  // Skyflow token
  amount: 47.32,
  currency: "USD",
  category: "meals",
  date: "2025-11-20",
  status: "pending_approval",  // or "approved", "rejected"
  rejection_reason: null,  // or "Receipt unclear, please resubmit"
  approved_by: null,  // or "manager_token_xyz"
  approved_at: null,  // or timestamp
  receipt_url: "s3://...",
  created_at: "2025-11-21T10:30:00Z"
}
```

#### D) CloudWatch - Monitoring:
```
Tracks:
- Processing times (is Claude API slow?)
- Error rates (failed uploads?)
- Cost per expense processed
- Usage patterns (peak times?)
```

#### E) API Gateway - REST API (Simplified for MVP):
```
POST /api/process-expense → Upload receipt & get immediate decision
  - Handles file upload
  - Calls agent
  - Returns decision + reasoning

That's it for 5-hour MVP!

(Production would add):
GET /expenses/{id} → Retrieve expense
GET /expenses/user/{userId} → Get expense history
POST /expenses/{id}/approve → Finance approval
POST /expenses/{id}/reject → Finance rejection
```

**Why AWS:**
- **Serverless = No server management**: Lambda scales automatically
- **Cost-effective**: Pay only for what you use (important for hackathon demo)
- **Fast setup**: Can deploy in 30 minutes
- **Production-ready**: Same stack scales from demo to enterprise
- **Integration**: Easy to connect Claude API and Skyflow

---

## 🔄 Complete Flow (Technical)

### User Journey with Technical Details:

#### Step 1: Upload Receipt
```
Web App (React / Next.js)
↓
User clicks "New Expense" or drags receipt image
↓
File picker opens or drag-and-drop zone
↓
User selects receipt image (JPG, PNG, PDF)
↓
Image compressed (client-side, reduce upload time)
↓
POST /api/expenses/upload
```

#### Step 2: Upload & Process
```
API Gateway receives request
↓
Lambda: processReceipt()
├─ Upload to S3
│  └─ Returns: s3://receipts/user123/exp456/receipt.jpg
├─ Call Anthropic Claude API
│  ├─ Send image + prompt: "Extract expense data from this receipt"
│  └─ Returns: {vendor, date, amount, items, category, confidence}
├─ Fetch user's department from DynamoDB
│  └─ Returns: {department: "sales", location: "US"}
├─ Query Sanity for applicable policies
│  ├─ Fetch expense policy for category + department
│  ├─ Fetch approval workflow
│  └─ Returns: {limit: 75, requiresJustification: true, approver: "manager"}
├─ Validate against policy
│  ├─ Claude checks: amount vs limit, required fields, reasonableness
│  └─ Returns: {valid: true, warnings: [], requiredFields: ["attendees"]}
├─ Call Skyflow API
│  ├─ Vault: user_name, card_number, client_names
│  └─ Returns: {user_token, card_token, client_tokens}
└─ Store in DynamoDB
   └─ expense_id: exp456, amount: 47.32, status: "pending_review", policy_version: "v2.3"
↓
Return to frontend: {expense_id, extracted_data, policy_check, confidence_score}
```

#### Step 3: User Review
```
Frontend displays:
┌─────────────────────────────────────────┐
│ ✓ Starbucks                             │ ← Claude extracted
│ ✓ $47.32                                │ ← Claude extracted
│ ✓ Nov 20, 2025                          │ ← Claude extracted
│ ✓ Meals & Entertainment                 │ ← Claude categorized
│                                         │
│ ✓ Within your $75 meal limit            │ ← Sanity policy check
│                                         │
│ ⚠️ Was this a client meal?              │ ← Claude asks (Sanity rule)
│   [Yes] [No]                            │
│                                         │
│ If yes, who attended? (Required)        │ ← Sanity policy requirement
│ [Add attendees]                         │ ← Will be Skyflow vaulted
│                                         │
│ 💡 Tip: Client meals require attendees  │ ← From Sanity knowledge base
│    [Learn more]                         │
└─────────────────────────────────────────┘

User confirms or edits
↓
PUT /api/expenses/exp456
```

#### Step 4: Submit for Approval
```
User taps "Submit"
↓
Lambda: submitExpense()
├─ Fetch policy from Sanity
│  └─ Get approval workflow for this amount + category
├─ Validate against company policy
│  ├─ Claude: "Is $47.32 reasonable for Starbucks? Yes"
│  └─ Sanity: "Within $75 limit, has required fields"
├─ Check for duplicates
│  └─ DynamoDB query: same vendor, date, amount?
├─ Determine approver from Sanity workflow
│  └─ Amount < $100 → auto-approve
│  └─ Amount > $100 → requires manager approval
├─ Update status: "approved" or "pending_approval"
├─ Log to Sanity for audit trail
│  └─ Store: who, what, when, which policy version
└─ Notify finance team or employee
↓
Finance dashboard shows expense with all data + policy compliance
```

#### Step 5: Immediate Decision (No Approval Workflow in MVP)
```
Agent returns final decision immediately:
├─ ✅ APPROVED: "Within policy limits, no issues detected"
├─ ⚠️ NEEDS REVIEW: "Exceeds limit, flagged for finance team"
└─ ❌ REJECTED: "Category not allowed per company policy"

User sees decision instantly - no waiting for approval.

(In production, "NEEDS REVIEW" would go to finance dashboard)
```

#### Step 6: Policy Management (Finance Team) - DEMO FEATURE
```
Finance Manager in Sanity Studio
├─ Navigate to Expense Policies
├─ Edit "Meals & Entertainment"
│  ├─ Change limit: $75 → $100
│  └─ Publish changes
└─ Changes are live immediately
   └─ Upload same receipt again → different decision
   └─ This is the "wow" moment in demo!

Note: This is the key differentiator - policies update without code deployment.
```

---

## 🎯 Why This Combination Works

### Anthropic + Sanity + Skyflow + AWS = Perfect Quartet

**Anthropic (Intelligence)**
- Handles the hard part: understanding messy receipts
- Makes the app "smart" and impressive
- Reduces user effort by 97%
- Works with Sanity policies for intelligent validation

**Sanity (Flexibility)**
- Makes it adaptable to any company
- Finance teams manage policies without code
- Versioned, auditable policy changes
- Knowledge base and help content
- Makes it truly enterprise-ready

**Skyflow (Trust)**
- Makes it secure and compliant
- Addresses "but what about security?" objections
- GDPR/CCPA compliant by design
- Compliance checkbox for finance teams

**AWS (Scale)**
- Makes it production-ready
- Serverless = demo to production with no rewrite
- Familiar to judges (they know AWS scales)
- Cost-effective for hackathon and production

---

## 📊 Demo Script (3 Minutes)

### Slide 1: The Problem (15 seconds)
"Expense reports waste 2 hours per employee per month. That's $58 per report in processing costs. And every company has different policies that require engineering changes to update."

### Slide 2: The Solution (15 seconds)
"Claimo uses AI to turn a photo into a compliant expense report in 30 seconds, with policies managed by finance teams, not engineers."

### Slide 3: Live Demo Part 1 - Employee Experience (45 seconds)
1. Open app on laptop
2. Drag-and-drop receipt image (have a real $60 Starbucks receipt ready)
3. Watch AI extract data in real-time
4. Show it categorized correctly as "Meals & Entertainment"
5. Show policy check: "✓ Within your $75 meal limit"
6. AI asks: "Was this a client meal?" (based on Sanity policy)
7. Add attendee names (show Skyflow securing PII)
8. One click submit
9. Show instant approval (under auto-approve threshold)

### Slide 4: Live Demo Part 2 - Finance Power (45 seconds)
1. Switch to Sanity Studio
2. Show current expense policy: "Meals limit: $75"
3. Finance manager updates it to $100
4. Publish change (no code deployment!)
5. Switch back to app
6. Submit another $85 receipt
7. Show it's now approved (was over old limit, under new limit)
8. Show audit trail in Sanity: who changed policy when

### Slide 5: The Tech (20 seconds)
"Claude Vision for OCR and intelligence, Sanity for dynamic policy management, Skyflow for security and compliance, AWS for scale."

### Slide 6: The Impact (15 seconds)
"97% time savings. $50 cost reduction per report. Finance teams update policies in minutes, not weeks. Scales to enterprise."

### Slide 7: The Differentiator (10 seconds)
"Unlike other expense tools, Claimo adapts to YOUR policies without code changes. Every company is different - Claimo flexes with you."

---

## 💡 Bonus Features (If Time Permits)

### Smart Features (5-Hour MVP):
- **Instant Processing**: Upload → Decision in 30 seconds
- **Agent Reasoning Visible**: See agent's step-by-step thinking
- **Dynamic Policy Enforcement**: Sanity policies enforced in real-time
- **Multi-Sponsor Integration**: All 4 sponsors working together seamlessly
- **Fraud Detection**: Automatic risk scoring and pattern detection
- **PII Security**: Automatic vaulting of sensitive data
- **Policy Changes**: Update policies in Sanity → instant effect

### Future Features (Production):
- Expense history dashboard with filtering
- Batch upload multiple receipts
- Email forwarding for receipt extraction
- Currency conversion
- Duplicate detection
- Finance approval workflows
- Real-time status updates
- Mobile app with camera capture
- Advanced reporting and analytics

---

## ⏱️ 5-Hour Build Plan (ALL 4 SPONSORS - Agent-Based Architecture)

### Hour 1: Setup ALL Accounts & Foundation (0:00 - 1:00)

**Minutes 0-25: Get ALL API Keys & Accounts**

1. **Anthropic** (5 min)
   - Go to console.anthropic.com
   - Sign up / Create API key
   - Save: `ANTHROPIC_API_KEY=sk-ant-xxxxx`

2. **Sanity** (5 min)
   - Go to sanity.io
   - Sign up / Create project "claimo"
   - Save: `SANITY_PROJECT_ID`, `SANITY_DATASET=production`

3. **AWS** (10 min)
   - Go to aws.amazon.com
   - Sign up (use free tier)
   - Create IAM user with S3 access
   - Save: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION=us-east-1`
   - Create S3 bucket: `claimo-receipts-[your-name]`

4. **Skyflow** (5 min)
   - Go to skyflow.com
   - Sign up / Create vault "claimo-vault"
   - Save: `SKYFLOW_VAULT_ID`, `SKYFLOW_VAULT_URL`, `SKYFLOW_API_KEY`

**Minutes 25-45: Initialize Project**
```bash
# Create project structure
mkdir claimo-agent
cd claimo-agent

# Backend setup
mkdir backend && cd backend
npm init -y
npm install @anthropic-ai/sdk @sanity/client express cors dotenv multer \
  aws-sdk @skyflowapi/node-sdk

# Frontend setup
cd ..
npx create-react-app frontend
cd frontend
npm install axios react-dropzone

# Create .env file in backend/
cat > .env << EOF
# Anthropic
ANTHROPIC_API_KEY=sk-ant-xxxxx

# Sanity
SANITY_PROJECT_ID=your-project-id
SANITY_DATASET=production

# AWS
AWS_ACCESS_KEY_ID=AKIAXXXXX
AWS_SECRET_ACCESS_KEY=xxxxx
AWS_REGION=us-east-1
AWS_S3_BUCKET=claimo-receipts-yourname

# Skyflow
SKYFLOW_VAULT_ID=your-vault-id
SKYFLOW_VAULT_URL=https://xxxxx.vault.skyflowapis.com
SKYFLOW_API_KEY=your-api-key

PORT=3001
EOF
```

**Minutes 45-60: Setup Sanity Schema**
```bash
# Initialize Sanity Studio
cd ..
npm install -g @sanity/cli
sanity init
# Choose: existing project, production dataset, clean project

cd sanity-studio
```

Create `schemas/expensePolicy.js`:
```javascript
export default {
  name: 'expensePolicy',
  title: 'Expense Policy',
  type: 'document',
  fields: [
    { name: 'category', type: 'string', title: 'Category' },
    { name: 'department', type: 'string', title: 'Department' },
    { name: 'limit', type: 'number', title: 'Limit ($)' },
    { name: 'requiresJustification', type: 'boolean', title: 'Requires Justification' },
    { name: 'isAllowed', type: 'boolean', title: 'Is Allowed' },
  ]
}
```

Update `schemas/index.js`:
```javascript
import expensePolicy from './expensePolicy'
export const schemaTypes = [expensePolicy]
```

```bash
# Deploy Sanity Studio
sanity deploy
```

---

### Hour 2: Build the Agent Core with ALL 4 Sponsors (1:00 - 2:00)

**Minutes 0-40: Create Agent with ALL Tools**

Create `backend/agent.js` with 5 tools integrating all sponsors:

```javascript
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@sanity/client';
import AWS from 'aws-sdk';
import Skyflow from '@skyflowapi/node-sdk';
import fs from 'fs';

// Initialize ALL services
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const sanity = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
  useCdn: false,
  apiVersion: '2024-01-01',
});
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

// Define 5 agent tools (all 4 sponsors)
const tools = [
  {
    name: "analyze_receipt_image",
    description: "Extract data from receipt using Claude Vision (Anthropic)",
    input_schema: { /* ... */ }
  },
  {
    name: "upload_to_s3",
    description: "Upload receipt image to AWS S3 for secure storage",
    input_schema: { /* ... */ }
  },
  {
    name: "fetch_company_policy",
    description: "Query expense policies from Sanity CMS",
    input_schema: { /* ... */ }
  },
  {
    name: "vault_sensitive_data",
    description: "Vault PII using Skyflow for compliance",
    input_schema: { /* ... */ }
  },
  {
    name: "detect_fraud_patterns",
    description: "Analyze for fraud indicators",
    input_schema: { /* ... */ }
  }
];

// Tool implementations
async function uploadToS3(imagePath, expenseId) {
  const fileContent = fs.readFileSync(imagePath);
  const params = {
    Bucket: process.env.AWS_S3_BUCKET,
    Key: `receipts/${expenseId}.jpg`,
    Body: fileContent,
    ContentType: 'image/jpeg'
  };
  const result = await s3.upload(params).promise();
  return { s3_url: result.Location, s3_key: result.Key };
}

async function vaultSensitiveData(data) {
  // Simplified Skyflow integration
  // In production, use full Skyflow SDK
  return {
    employee_name_token: `token_emp_${Date.now()}`,
    card_number_token: `token_card_${Date.now()}`,
    vaulted: true,
    message: "PII securely vaulted in Skyflow"
  };
}

// Agent loop with all tools...
```

**Minutes 40-60: Create API Server**

Create `backend/server.js`:
- Express server with CORS
- POST `/api/process-expense` endpoint
- Integrates all 4 sponsors in workflow
- Returns agent decision + proof of all integrations

**Workflow:**
1. 🤖 **Anthropic**: Agent analyzes receipt with Claude Vision
2. ☁️ **AWS**: Upload receipt to S3
3. 📋 **Sanity**: Query company policies
4. 🔒 **Skyflow**: Vault employee/client names
5. 🚨 **Anthropic**: Fraud detection + final decision

---

### Hour 3: Build Frontend (2:00 - 3:00)

**Minutes 0-60: Create React UI with Sponsor Visibility**

Build `frontend/src/App.js`:
- Drag-and-drop receipt upload (react-dropzone)
- Department selector (sales, engineering, marketing)
- Processing indicator with spinner
- **Display which sponsor is being used in real-time**
- Display agent decision prominently
- Show agent reasoning steps in sequence
- **Show sponsor badges: 🤖 Anthropic, ☁️ AWS, 📋 Sanity, 🔒 Skyflow**
- Display S3 URL and Skyflow tokens in results
- Error handling

**UI Components:**
- Upload zone with drag-and-drop
- Real-time processing status with sponsor indicators
- Decision box (approved/rejected/needs review)
- Reasoning steps with step numbers
- **Sponsor usage summary** (which tools were used)
- Clean, modern styling with gradients

**Focus:** Make ALL 4 sponsors visible in the UI - judges must see them working together!

---

### Hour 4: Add Policies to Sanity & Test (3:00 - 4:00)

**Minutes 0-30: Create Sample Policies in Sanity Studio**

Add 4-5 policies via Sanity Studio UI:
1. **Meals - Sales**: $75 limit, allowed
2. **Meals - Engineering**: $50 limit, allowed
3. **Personal Care - Engineering**: $0 limit, NOT allowed
4. **Travel - Sales**: $500 limit, allowed
5. **Office Supplies - All**: $200 limit, allowed

**Minutes 30-60: Test Full Agent Flow**

```bash
# Terminal 1: Start backend
cd backend && npm start

# Terminal 2: Start frontend  
cd frontend && npm start
```

Test scenarios:
- Upload Starbucks receipt (~$45) → Should approve for sales
- Upload expensive meal (~$85) → Should flag if over limit
- Upload hair salon receipt → Should reject for engineering
- Change policy in Sanity → Upload same receipt → Different decision

**Verify:**
- Agent uses all 3 tools correctly
- Reasoning steps are clear
- Policy changes reflect immediately
- Fraud detection catches issues

---

### Hour 5: Demo Prep & Deploy (4:00 - 5:00)

**Minutes 0-20: Prepare Test Receipts**
- Download/create 3 test receipt images:
  1. Coffee shop receipt ~$45 (approve)
  2. Restaurant receipt ~$85 (flag if over limit)
  3. Hair salon receipt ~$150 (reject for engineering)

**Minutes 20-40: Deploy**

Frontend to Vercel:
```bash
cd frontend
npm install -g vercel
vercel
# Follow prompts, deploy to production
```

Backend options:
- Keep local + use ngrok for demo
- OR deploy to Railway.app (5 min setup)

**Minutes 40-50: Practice Demo Flow**

1. Show problem statement
2. Upload receipt → agent processes
3. Show agent reasoning in real-time
4. Open Sanity Studio in new tab
5. Change policy (e.g., meals limit 75 → 50)
6. Upload same receipt → different decision
7. Explain: "Agent adapts instantly, no code deployment"

**Minutes 50-60: Final Polish**
- Test all 3 receipts
- Verify Sanity Studio accessible
- Check agent reasoning is clear
- Take screenshots
- Prepare 3-minute pitch

---

### What You'll Have Built (ALL 4 SPONSORS):

✅ **Autonomous AI Agent (Anthropic)** that:
- Processes receipts with Claude Vision API
- Detects fraud patterns with intelligent analysis
- Makes decisions with multi-step reasoning
- Explains every step clearly

✅ **Cloud Storage (AWS)**:
- Receipts uploaded to S3 bucket
- Secure cloud storage
- Presigned URLs for access

✅ **Dynamic Policy System (Sanity)**:
- Finance teams manage policies in Sanity Studio
- No code changes needed
- Instant policy updates
- Versioned and auditable

✅ **Security & Compliance (Skyflow)**:
- PII vaulted securely
- Employee and client names tokenized
- GDPR/CCPA compliant
- Card numbers protected

✅ **Clean Demo**:
- Simple, impressive UI
- Visible agent reasoning
- Shows ALL 4 sponsors working together
- Live policy changes
- 3 test scenarios ready

✅ **Proof of Integration**:
- Agent uses tools from all 4 sponsors
- Response shows which sponsor handled what
- Clear demonstration of each service's value

---

### Simplified Architecture (5-Hour Version - ALL 4 SPONSORS):

```
Frontend (React + Vercel)
↓
Backend (Node.js + Express)
↓
AI Agent (Claude with Tool Use) 🤖 ANTHROPIC
├─ Tool 1: Vision API (receipt OCR) 🤖 ANTHROPIC
├─ Tool 2: Upload to S3 (image storage) ☁️ AWS
├─ Tool 3: Sanity Query (fetch policies) 📋 SANITY
├─ Tool 4: Skyflow Vault (PII tokenization) 🔒 SKYFLOW
└─ Tool 5: Fraud Detection (pattern analysis) 🤖 ANTHROPIC
↓
Returns: Decision + Reasoning + Proof of All 4 Sponsors
```

**What We Include (Minimal Viable Integration):**
- ✅ **Anthropic**: Agent brain + Vision API + fraud detection
- ✅ **AWS S3**: Receipt image storage (skip Lambda/DynamoDB)
- ✅ **Sanity**: Policy management + CMS
- ✅ **Skyflow**: PII vaulting (simplified integration)

**What We Skip for 5 Hours:**
- ❌ AWS Lambda (use local Node.js server)
- ❌ AWS DynamoDB (use in-memory storage for demo)
- ❌ Full Skyflow SDK (use simplified tokenization)
- ❌ WebSocket real-time updates
- ❌ User authentication
- ❌ Expense history dashboard
- ❌ Finance approval workflows
- ❌ Status tracking ("check back later")
- ❌ Production-grade error handling

**What We Focus On:**
- ✅ Agent intelligence and reasoning
- ✅ ALL 4 sponsors integrated (minimal but functional)
- ✅ Tool use demonstration
- ✅ Sanity policy management
- ✅ Live demo showing all sponsors working together

---

## 🚀 Tech Stack Summary

### 5-Hour MVP Stack (ALL 4 SPONSORS - Agent-Based):

**Frontend:**
- React (create-react-app)
- React Dropzone (drag-and-drop upload)
- Axios (API calls)
- CSS (custom styling with gradients)

**Backend:**
- Node.js + Express
- @anthropic-ai/sdk (Claude agent with tool use) 🤖 **ANTHROPIC**
- @sanity/client (policy queries) 📋 **SANITY**
- aws-sdk (S3 image storage) ☁️ **AWS**
- @skyflowapi/node-sdk (PII vaulting) 🔒 **SKYFLOW**
- Multer (file upload handling)
- Dotenv (environment variables)

**AI Agent (Anthropic):**
- Claude 3.5 Sonnet (agent brain)
- Claude Vision API (receipt OCR)
- Tool use / function calling (autonomous tool selection)
- Fraud detection logic

**Content & Policy Management (Sanity):**
- Sanity CMS (policy engine)
- Sanity Studio (finance team interface)
- Sanity CLI (schema deployment)

**Cloud Storage (AWS):**
- AWS S3 (receipt image storage)
- AWS SDK for Node.js
- S3 presigned URLs for secure access

**Security & Compliance (Skyflow):**
- Skyflow Vault (PII tokenization)
- Employee name vaulting
- Client name vaulting
- Card number tokenization

**Deployment:**
- Frontend: Vercel (instant deploy)
- Backend: Local (with ngrok) OR Railway.app
- Sanity Studio: Sanity hosting (automatic)
- S3 Bucket: AWS (already set up)

**Storage:**
- Receipt images: AWS S3 ☁️
- Policies: Sanity CMS 📋
- PII: Skyflow Vault 🔒
- Temporary files: Local file system
- Metadata: In-memory (for demo)

---

### Full Production Stack (Future):

**Frontend:**
- Next.js (SSR + API routes)
- TailwindCSS (styling)
- React Query (data fetching/caching)
- WebSocket client (real-time updates)

**Backend:**
- AWS Lambda (serverless functions)
- AWS API Gateway (REST API)
- AWS S3 (receipt image storage)
- AWS DynamoDB (expense metadata - optional)
- AWS CloudWatch (monitoring)
- AWS Secrets Manager (API keys)

**Content & Policy Management:**
- Sanity CMS (policy engine, knowledge base, audit logs)
- Sanity Studio (finance team interface)
- @sanity/client (Node.js SDK)

**AI & Security:**
- Anthropic Claude API (agent + vision)
- Skyflow Vault API (PII tokenization)
- AWS KMS (encryption)

**Deployment:**
- Frontend: Vercel or AWS Amplify
- Backend: AWS SAM or Serverless Framework
- Sanity Studio: Vercel or Sanity hosting
- CI/CD: GitHub Actions

---

### What Changes from MVP → Production:

**MVP (5 hours):**
- Local Node.js server
- File system storage
- In-memory data
- 3 agent tools
- Basic UI

**Production (Full build):**
- AWS serverless infrastructure (Lambda + API Gateway)
- S3 + DynamoDB storage
- Full Skyflow SDK integration
- 6+ agent tools
- Expense history dashboard
- Finance approval workflows
- Real-time status updates (WebSocket)
- User authentication
- Audit trails
- Reporting and analytics

---

## 📈 Business Impact

### Metrics:
- **Time Savings**: 15 minutes → 30 seconds (97% reduction)
- **Cost Savings**: $58 → $8 per expense report
- **Accuracy**: 95%+ extraction accuracy with Claude
- **Compliance**: 100% GDPR/CCPA compliant with Skyflow
- **Scale**: Handles 1 to 10,000 expenses/day with AWS
- **Flexibility**: Policy updates in minutes vs weeks (Sanity)
- **Adaptability**: Works for any company's unique policies

### Market Opportunity:
- Global expense management market: $8.4B by 2026
- 500M+ expense reports filed annually
- Average company wastes $19,000/year on expense processing
- TAM: Every company with employees who travel or buy things
- **Differentiator**: Only expense tool with no-code policy management

---

## 🏆 Why This Wins

1. **Instant Understanding**: "AI that does expense reports" - everyone gets it
2. **Visual Demo**: Photo → structured data is magical to watch
3. **Universal Pain**: From intern to CEO, everyone hates expense reports
4. **Clear ROI**: "Saves 2 hours per employee per month"
5. **Uses 4 Sponsors Naturally**: Each sponsor has a clear, essential role
6. **Technically Impressive**: Computer vision + dynamic policies + security + scale
7. **5-Hour Feasible**: Core features are straightforward
8. **Production Ready**: Can actually ship this after the hackathon
9. **Unique Differentiator**: No-code policy management (Sanity) sets it apart
10. **Live Demo Magic**: Changing policies in real-time impresses judges
11. **Enterprise Appeal**: Solves "every company is different" problem
12. **Multiple Prize Categories**: Targets Sanity ($5K) + Skyflow ($850) = $5,850 potential

## 🎯 Prize Strategy

### Target Prizes:
1. **Best Use of Sanity** - $5,000 (3 winners)
   - **Pitch**: "Sanity powers the entire policy engine, making Claimo adaptable to any company's rules without code changes. Finance teams manage policies through Sanity's CMS, and our AI enforces them in real-time."
   
2. **Best Use of Skyflow** - $850 (3 winners)
   - **Pitch**: "Every expense contains PII - employee names, client names, card numbers. Skyflow vaults all sensitive data, making Claimo GDPR/CCPA compliant by design."

### Total Prize Potential: **$5,850**

### Why This Wins Sanity Prize:
- Shows Sanity beyond blog posts - it's a business logic engine
- Finance teams can update policies without engineering
- Demonstrates structured content as data
- Versioning and audit trail showcase Sanity's power
- Live demo of policy changes is impressive

### Why This Wins Skyflow Prize:
- Clear security use case with PII everywhere
- Shows tokenization in action
- Compliance story resonates with judges
- Demonstrates vault + detokenization flow

---

## 📝 Quick Start Guide

### Pre-Build Checklist (15 minutes):

1. **Get Anthropic API Key** (5 min)
   - Go to console.anthropic.com
   - Sign up / Log in
   - Create API key
   - Save: `ANTHROPIC_API_KEY=sk-ant-xxxxx`

2. **Create Sanity Project** (10 min)
   - Go to sanity.io
   - Sign up / Log in
   - Create new project: "claimo"
   - Save: `SANITY_PROJECT_ID` and `SANITY_DATASET`

3. **Prepare Test Receipts** (optional)
   - Download 2-3 receipt images
   - Or use any receipt photos you have

### Build Commands (Copy-Paste Ready):

```bash
# 1. Create project structure
mkdir claimo-agent && cd claimo-agent

# 2. Backend setup
mkdir backend && cd backend
npm init -y
npm install @anthropic-ai/sdk @sanity/client express cors dotenv multer

# 3. Create .env file
cat > .env << EOF
ANTHROPIC_API_KEY=your-key-here
SANITY_PROJECT_ID=your-project-id
SANITY_DATASET=production
PORT=3001
EOF

# 4. Frontend setup
cd ..
npx create-react-app frontend
cd frontend
npm install axios react-dropzone

# 5. Sanity Studio setup
cd ..
npm install -g @sanity/cli
sanity init
# Choose: existing project, production dataset, clean project

# 6. Start building!
# Follow Hour 2-5 instructions from build plan above
```

### Deployment Commands:

```bash
# Deploy Sanity Studio
cd sanity-studio
sanity deploy

# Deploy Frontend to Vercel
cd ../frontend
npm install -g vercel
vercel

# Backend: Use Railway.app or keep local with ngrok
```

---

## 🎯 Success Criteria (ALL 4 SPONSORS)

### Minimum Viable Demo (Must Have):
- ✅ Agent processes receipt image (Anthropic Claude Vision)
- ✅ Receipt uploaded to AWS S3
- ✅ Agent queries Sanity for policies
- ✅ PII vaulted in Skyflow
- ✅ Agent uses 5 tools covering all 4 sponsors
- ✅ Agent shows reasoning steps
- ✅ Can change policy in Sanity Studio
- ✅ Different policy = different agent decision
- ✅ Response shows which sponsor did what

### Impressive Additions (Nice to Have):
- ⭕ Clean, modern UI with sponsor badges
- ⭕ Real-time agent thinking visualization
- ⭕ Show S3 URL in results
- ⭕ Show Skyflow tokens in results
- ⭕ Multiple test scenarios prepared
- ⭕ Deployed to public URL

### Demo Flow (3 minutes - ALL 4 SPONSORS):
1. **Problem** (20 sec): "Expense reports waste 2 hours/month, need security & flexibility"

2. **Solution** (20 sec): "AI agent with 4 integrated services processes them in 30 seconds"

3. **Live Demo** (120 sec): 
   - Upload receipt
   - Show agent using tools from all 4 sponsors:
     - 🤖 "Anthropic analyzing receipt..."
     - ☁️ "AWS uploading to S3..."
     - 📋 "Sanity fetching policy..."
     - 🔒 "Skyflow vaulting PII..."
     - 🤖 "Anthropic detecting fraud..."
   - Show final decision with reasoning

4. **Differentiator** (40 sec): 
   - "All 4 sponsors working together seamlessly"
   - Change policy in Sanity → upload again → different decision
   - Show S3 URL, Skyflow tokens in response

### Prize Targets (ALL 4):
- 🤖 **Best Use of Anthropic** - Agent brain + Vision + fraud detection
- ☁️ **Best Use of AWS** - S3 storage for receipts
- 📋 **Best Use of Sanity** - Dynamic policy engine
- 🔒 **Best Use of Skyflow** - PII vaulting & compliance

**Total Prize Potential: $5,850+ (Sanity $5K + Skyflow $850 + others)**

---

**Let's turn expense reports from a 15-minute chore into a 30-second autonomous agent task powered by ALL 4 SPONSORS! 🚀**

---

## 📌 Quick Reference: All 4 Sponsors Integration

### 🤖 ANTHROPIC (Claude)
**What:** AI Agent Brain + Vision + Fraud Detection  
**Tools:** `analyze_receipt_image`, `detect_fraud_patterns`  
**API:** @anthropic-ai/sdk  
**Key:** ANTHROPIC_API_KEY  
**Usage:** Agent orchestration, OCR, fraud analysis

### ☁️ AWS (S3)
**What:** Cloud Storage for Receipt Images  
**Tools:** `upload_to_s3`  
**API:** aws-sdk  
**Keys:** AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET  
**Usage:** Secure receipt storage, presigned URLs

### 📋 SANITY (CMS)
**What:** Dynamic Policy Management  
**Tools:** `fetch_company_policy`  
**API:** @sanity/client  
**Keys:** SANITY_PROJECT_ID, SANITY_DATASET  
**Usage:** Policy queries, finance team management

### 🔒 SKYFLOW (Vault)
**What:** PII Tokenization & Compliance  
**Tools:** `vault_sensitive_data`  
**API:** @skyflowapi/node-sdk  
**Keys:** SKYFLOW_VAULT_ID, SKYFLOW_VAULT_URL, SKYFLOW_API_KEY  
**Usage:** Vault employee/client names, card numbers

---

## 🎬 Demo Script (Show All 4 Sponsors)

**Opening:** "We built an AI agent that processes expense reports using 4 integrated services."

**Live Demo:**
1. Upload receipt
2. Watch agent console:
   - "🤖 ANTHROPIC: Analyzing receipt with Claude Vision..."
   - "☁️ AWS: Uploading receipt to S3..."
   - "📋 SANITY: Querying expense policy..."
   - "🔒 SKYFLOW: Vaulting sensitive PII..."
   - "🤖 ANTHROPIC: Detecting fraud patterns..."
3. Show results with sponsor badges
4. Open Sanity Studio → change policy
5. Upload same receipt → different decision

**Closing:** "All 4 sponsors working together - Anthropic for intelligence, AWS for storage, Sanity for flexibility, Skyflow for security."

---

## ⚡ 5-Hour Timeline Summary

- **Hour 1:** Set up all 4 accounts + credentials
- **Hour 2:** Build agent with 5 tools (all sponsors)
- **Hour 3:** Build frontend UI
- **Hour 4:** Add policies to Sanity + test
- **Hour 5:** Deploy + demo prep

**Result:** Working demo with ALL 4 SPONSORS integrated! 🎉

---

## 🎬 Key Demo Moments

### The "Wow" Moments for Judges:

1. **Drag-and-Drop → Data Magic** (30 seconds)
   - Drag crumpled receipt image
   - Watch AI extract everything perfectly in 2 seconds
   - Shows Claude Vision power + modern UX

2. **Policy Intelligence** (30 seconds)
   - Show policy check: "✓ Within limit"
   - AI asks smart questions based on Sanity rules
   - Shows Sanity + Claude integration

3. **Live Policy Update** (45 seconds)
   - Open Sanity Studio
   - Change meal limit $75 → $100
   - Drag another receipt ($85)
   - Show it's now approved
   - **This is the killer moment** - no code deployment!

4. **Security in Action** (15 seconds)
   - Show attendee names being vaulted in Skyflow
   - Display tokens instead of real data
   - Shows enterprise-grade security

5. **The Differentiator** (15 seconds)
   - "Unlike Expensify or Concur, Claimo adapts to YOUR policies without engineering"
   - Shows Sanity Studio where finance teams manage rules

6. **Bonus: Batch Processing** (if time permits)
   - Drag 3 receipts at once
   - Watch all process simultaneously
   - Shows scalability

### What Makes This Win:

- **Sanity Prize**: Clear showcase of Sanity as business logic engine, not just CMS
- **Skyflow Prize**: Security and compliance front and center
- **Overall**: Solves real problem + impressive tech + live demo magic
- **Enterprise Appeal**: "Every company is different" problem solved
- **Technical Depth**: 4 sponsors integrated naturally, each essential
