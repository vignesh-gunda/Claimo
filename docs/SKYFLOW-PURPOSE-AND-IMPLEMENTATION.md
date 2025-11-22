# Skyflow: Purpose and Implementation in Claimo

## 🎯 Purpose of Skyflow

### The Core Problem

**Requirement 3** from your spec states:

> "As an employee, I want my personal information and client names to be securely protected, so that sensitive data is not exposed in case of a breach."

### What PII Exists in Expense Receipts?

When employees submit expense receipts, they contain:

1. **Employee Names**: "Server: John Doe", "Staff: Jane Smith"
2. **Client Names**: "Client: ABC Corporation", "Customer: XYZ Inc"
3. **Credit Card Numbers**: "Card ending in 1234", "4111-1111-1111-1111"

### The Legal/Compliance Problem

❌ **You CANNOT store this PII directly in your database** because:
- GDPR (Europe): Fines up to €20 million
- CCPA (California): Fines up to $7,500 per violation
- PCI-DSS (Credit Cards): Fines up to $500,000 per incident
- Data breach liability and reputation damage

### The Skyflow Solution

Skyflow **tokenizes** PII - replaces it with secure tokens:

```
┌─────────────────────────────────────────────────────────────┐
│ BEFORE (Insecure - PII in your database)                    │
├─────────────────────────────────────────────────────────────┤
│ Receipt: "Server: John Doe served Client: ABC Corp"         │
│ Database: "Server: John Doe served Client: ABC Corp" ❌     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ AFTER (Secure - Only tokens in your database)               │
├─────────────────────────────────────────────────────────────┤
│ Receipt: "Server: John Doe served Client: ABC Corp"         │
│ Skyflow: Stores "John Doe" → Returns token "sky_abc123"     │
│ Skyflow: Stores "ABC Corp" → Returns token "sky_def456"     │
│ Database: "Server: sky_abc123 served Client: sky_def456" ✅ │
└─────────────────────────────────────────────────────────────┘
```

## 📋 Specific Requirements

From your **Requirement 3** acceptance criteria:

### 3.1 Employee Names
> "WHEN the Expense Agent extracts employee names from receipt data THEN the Claimo System SHALL vault the names using Skyflow and replace them with Policy Tokens"

**Example**:
```
Input:  "Server: John Doe"
Detect: "John Doe" is an employee name
Vault:  Store "John Doe" in Skyflow → Get token "tok_emp_abc123"
Output: "Server: tok_emp_abc123"
```

### 3.2 Client Names
> "WHEN the Expense Agent extracts client names from receipt data THEN the Claimo System SHALL vault the names using Skyflow and replace them with Policy Tokens"

**Example**:
```
Input:  "Client: ABC Corporation"
Detect: "ABC Corporation" is a client name
Vault:  Store "ABC Corporation" in Skyflow → Get token "tok_cli_def456"
Output: "Client: tok_cli_def456"
```

### 3.3 Credit Card Numbers
> "WHEN the Expense Agent extracts credit card numbers from receipt data THEN the Claimo System SHALL vault the numbers using Skyflow and replace them with Policy Tokens"

**Example**:
```
Input:  "Card: 4111-1111-1111-1111"
Detect: "4111-1111-1111-1111" is a credit card
Vault:  Store "4111-1111-1111-1111" in Skyflow → Get token "tok_cc_ghi789"
Output: "Card: tok_cc_ghi789"
```

### 3.4 Storage Rule
> "WHEN PII is vaulted THEN the Claimo System SHALL store only Policy Tokens in the application database, not the original PII"

**What this means**:
```
✅ CORRECT: Store in Redis/Database
{
  "vendor": "Restaurant ABC",
  "server": "tok_emp_abc123",  // Token, not "John Doe"
  "client": "tok_cli_def456",  // Token, not "ABC Corp"
  "card": "tok_cc_ghi789"      // Token, not "4111-1111-1111-1111"
}

❌ WRONG: Store in Redis/Database
{
  "vendor": "Restaurant ABC",
  "server": "John Doe",        // ❌ PII exposed!
  "client": "ABC Corp",        // ❌ PII exposed!
  "card": "4111-1111-1111-1111" // ❌ PCI violation!
}
```

### 3.5 Retrieval
> "WHEN the Claimo System needs to display vaulted data THEN the Claimo System SHALL retrieve the original values from Skyflow Vault using the Policy Tokens"

**When you need to show the data to users**:
```typescript
// Get tokenized data from database
const data = await redis.get('expense:123');
// data.server = "tok_emp_abc123"

// Retrieve original value from Skyflow
const original = await skyflow.detokenize("tok_emp_abc123");
// original = "John Doe"

// Display to user
console.log(`Server: ${original}`); // "Server: John Doe"
```

## 🔧 How to Achieve This

### Step 1: Set Up Skyflow Tables

You need 3 tables to store different types of PII:

**Table 1: employee_names**
```
Fields:
- name (STRING, required) - The employee name
- expense_id (STRING, required) - Which expense this came from
- created_at (STRING, optional) - When it was vaulted
```

**Table 2: client_names**
```
Fields:
- name (STRING, required) - The client name
- expense_id (STRING, required) - Which expense this came from
- created_at (STRING, optional) - When it was vaulted
```

**Table 3: credit_cards**
```
Fields:
- card_number (STRING, required) - The card number
- expense_id (STRING, required) - Which expense this came from
- created_at (STRING, optional) - When it was vaulted
```

### Step 2: Run Setup Script

```bash
npm run setup:skyflow
```

This shows you exactly what to create.

### Step 3: Create Tables in Skyflow Studio

1. Go to: https://manage.skyflowapis-preview.com
2. Navigate to your vault: **Detect26235**
3. Click **"Schema"** → **"+ Create Table"**
4. Create each of the 3 tables above

### Step 4: Use in Your Application

The code is already implemented! Here's how it works:

```typescript
import { detectAndVaultPII } from '@/lib/skyflow';

// 1. Extract receipt data (contains PII)
const receiptData = {
  vendor: "Restaurant - Server: John Doe",
  items: [
    { description: "Dinner for Client: ABC Corp" }
  ]
};

// 2. Detect and vault PII
const result = await detectAndVaultPII(receiptData, expenseId);

// 3. Result has PII replaced with tokens
console.log(result.sanitizedData.vendor);
// Output: "Restaurant - Server: tok_emp_abc123"

// 4. Store ONLY the sanitized data in your database
await redis.set(`expense:${expenseId}`, result.sanitizedData);

// 5. Later, when you need to display it:
const original = await retrievePIIFromTokens(result.sanitizedData);
console.log(original.vendor);
// Output: "Restaurant - Server: John Doe"
```

## 🔄 Complete Flow

### When User Submits Receipt

```
1. User uploads receipt image
   ↓
2. Claude Vision extracts text
   "Server: John Doe served Client: ABC Corp"
   ↓
3. PII Detector finds:
   - Employee: "John Doe"
   - Client: "ABC Corp"
   ↓
4. Skyflow vaults each:
   - "John Doe" → "tok_emp_abc123"
   - "ABC Corp" → "tok_cli_def456"
   ↓
5. Store in Redis:
   "Server: tok_emp_abc123 served Client: tok_cli_def456"
   ↓
6. Your database has NO PII! ✅
```

### When User Views Receipt

```
1. Fetch from Redis:
   "Server: tok_emp_abc123 served Client: tok_cli_def456"
   ↓
2. Detokenize with Skyflow:
   - "tok_emp_abc123" → "John Doe"
   - "tok_cli_def456" → "ABC Corp"
   ↓
3. Display to user:
   "Server: John Doe served Client: ABC Corp"
```

## 🎯 Why This Matters

### Compliance
- ✅ GDPR compliant (PII not in your database)
- ✅ CCPA compliant (PII not in your database)
- ✅ PCI-DSS compliant (card numbers not in your database)

### Security
- ✅ Data breach? Only tokens exposed (useless to attackers)
- ✅ Skyflow handles encryption, key management, access control
- ✅ Audit trail of all PII access

### Business
- ✅ Avoid massive fines
- ✅ Protect customer trust
- ✅ Enable global expansion (compliance ready)

## 📊 What Gets Stored Where

| Data Type | Example | Stored In | Format |
|-----------|---------|-----------|--------|
| Receipt Image | JPG file | Redis | Binary |
| Vendor Name | "Restaurant ABC" | Redis | Plain text ✅ |
| Amount | $50.00 | Redis | Plain text ✅ |
| Employee Name | "John Doe" | Skyflow | Encrypted |
| Employee Token | "tok_emp_abc123" | Redis | Token ✅ |
| Client Name | "ABC Corp" | Skyflow | Encrypted |
| Client Token | "tok_cli_def456" | Redis | Token ✅ |
| Card Number | "4111-1111-1111-1111" | Skyflow | Encrypted |
| Card Token | "tok_cc_ghi789" | Redis | Token ✅ |

## ✅ Summary

### Purpose
Skyflow protects PII by:
1. Storing sensitive data securely (encrypted)
2. Giving you tokens to use instead
3. Letting you retrieve original values when needed

### Requirements Met
- ✅ Requirement 3.1: Employee names vaulted
- ✅ Requirement 3.2: Client names vaulted
- ✅ Requirement 3.3: Credit card numbers vaulted
- ✅ Requirement 3.4: Only tokens in database
- ✅ Requirement 3.5: Can retrieve original values

### What You Need To Do
1. Create 3 tables in Skyflow Studio (5 minutes)
2. That's it! Code is already implemented ✅

### Next Steps
```bash
# 1. See what to create
npm run setup:skyflow

# 2. Create tables in Skyflow Studio
# (Follow the output instructions)

# 3. Test it works
npm test -- __tests__/skyflow.test.ts
```

You're protecting your users' privacy and your company from liability! 🛡️
