# Skyflow: DeIdentification vs Vault Insert

## Overview

Skyflow offers two approaches for PII tokenization. Since you mentioned you're using **DeIdentification (Detect)** and already have a table, let's clarify which approach is best for your use case.

## Approach 1: DeIdentification (Detect) ✅ RECOMMENDED FOR YOU

### What It Is
- AI-powered automatic PII detection
- No predefined tables needed
- Skyflow automatically identifies sensitive data
- Works with unstructured text

### How It Works
```typescript
import { deidentifyReceiptData } from '@/lib/skyflow';

// Automatically detects and tokenizes PII
const result = await deidentifyReceiptData(receiptData, expenseId);
// Returns: sanitized data with all PII replaced by tokens
```

### Pros
- ✅ No table setup required
- ✅ AI automatically detects PII types
- ✅ Works with any text format
- ✅ Handles multiple PII types automatically
- ✅ Easier to implement

### Cons
- ❌ Less control over what gets tokenized
- ❌ May detect PII you don't want tokenized
- ❌ Requires Detect feature enabled

### When To Use
- ✅ You have Skyflow Detect enabled
- ✅ You want automatic PII detection
- ✅ You don't want to manage table schemas
- ✅ You're processing unstructured text

## Approach 2: Vault Insert (Manual)

### What It Is
- Manual PII tokenization
- Requires predefined vault tables
- You control exactly what gets tokenized
- Structured data storage

### How It Works
```typescript
import { detectAndVaultPII } from '@/lib/skyflow';

// Manually detect and vault specific PII
const result = await detectAndVaultPII(receiptData, expenseId);
// Returns: sanitized data with detected PII vaulted in specific tables
```

### Pros
- ✅ Full control over tokenization
- ✅ Structured data in vault tables
- ✅ Can query vaulted data
- ✅ Explicit PII categorization

### Cons
- ❌ Requires table setup
- ❌ Manual PII detection logic
- ❌ More code to maintain
- ❌ Need to update tables for new PII types

### When To Use
- ✅ You need structured PII storage
- ✅ You want to query vaulted data
- ✅ You need explicit control
- ✅ You don't have Detect enabled

## Which Should You Use?

### Use DeIdentification If:
1. ✅ You have Skyflow Detect/DeIdentification enabled
2. ✅ You already have a table in Skyflow (it's for Detect)
3. ✅ You want automatic PII detection
4. ✅ You're processing receipts with varying formats

### Use Vault Insert If:
1. You need to query PII by specific fields
2. You want structured PII storage
3. You need explicit control over tokenization
4. You don't have Detect enabled

## Your Situation

Based on your message:
> "We are using DeIdentification in skyflow is that correct there is already 1 table already present in the skyflow console"

**You should use DeIdentification (Approach 1)** ✅

The table you see is likely created automatically by Skyflow Detect for storing detected entities.

## Implementation

### Current Implementation
We've implemented **both approaches** in the codebase:

1. **DeIdentification** (in `lib/skyflow/deidentify.ts`)
   - `deidentifyReceiptData()` - Tokenize receipt data
   - `reidentifyReceiptData()` - Restore original data
   - `deidentifyText()` - Tokenize any text
   - `reidentifyText()` - Restore any text

2. **Vault Insert** (in `lib/skyflow/client.ts` and `vaulting.ts`)
   - `detectAndVaultPII()` - Manual detection and vaulting
   - `retrievePIIFromTokens()` - Retrieve from vault
   - Requires 3 tables: employee_names, client_names, credit_cards

### Switching to DeIdentification

To use DeIdentification instead of Vault Insert:

**Before** (Vault Insert):
```typescript
import { detectAndVaultPII } from '@/lib/skyflow';

const result = await detectAndVaultPII(receiptData, expenseId);
```

**After** (DeIdentification):
```typescript
import { deidentifyReceiptData } from '@/lib/skyflow';

const result = await deidentifyReceiptData(receiptData, expenseId);
```

## Testing DeIdentification

Create a test file to verify it works:

```typescript
import { deidentifyText, reidentifyText } from '@/lib/skyflow';

// Test with sample text containing PII
const text = "Server: John Doe served Client: ABC Corp. Card ending in 1234.";

// Deidentify
const result = await deidentifyText(text, 'test-expense-123');
console.log('Tokenized:', result.deidentifiedText);
console.log('Tokens:', result.tokens);

// Reidentify
const original = await reidentifyText(result.deidentifiedText);
console.log('Original:', original);
```

## Configuration

### For DeIdentification
No additional configuration needed! Just ensure:
- ✅ Skyflow Detect is enabled in your account
- ✅ Service account has Detect permissions
- ✅ Environment variables are set

### For Vault Insert
Requires:
- ❌ Create 3 tables manually
- ❌ Configure table schemas
- ❌ Update code to use specific tables

## Recommendation

**Use DeIdentification** for your Claimo application because:

1. ✅ You already have Detect enabled
2. ✅ Receipts have varying formats
3. ✅ Automatic detection is more robust
4. ✅ Less setup and maintenance
5. ✅ Skyflow's AI handles edge cases

## Next Steps

1. **Test DeIdentification**:
   ```bash
   # Create a test script
   node scripts/test-deidentify.js
   ```

2. **Update Application Code**:
   - Replace `detectAndVaultPII` with `deidentifyReceiptData`
   - Update imports to use deidentify functions

3. **Remove Table Setup**:
   - You don't need to create the 3 tables
   - The existing table is for Detect

4. **Verify**:
   ```bash
   npm test -- __tests__/skyflow.test.ts
   ```

## Summary

| Feature | DeIdentification | Vault Insert |
|---------|-----------------|--------------|
| Setup | ✅ None | ❌ Create tables |
| PII Detection | ✅ Automatic | ❌ Manual |
| Flexibility | ✅ High | ⚠️ Medium |
| Control | ⚠️ Less | ✅ More |
| Maintenance | ✅ Low | ❌ High |
| **Your Use Case** | ✅ **RECOMMENDED** | ❌ Not needed |

**Conclusion**: Use DeIdentification for your Claimo application! 🎉
