# Skyflow Visual Setup Guide

## Overview: What You're Building

```
┌─────────────────────────────────────────────────────────────┐
│                    SKYFLOW VAULT                            │
│                   (Detect26235)                             │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Table: employee_names                                │ │
│  │  ┌──────────────┬──────────┬────────────┬───────────┐ │ │
│  │  │ skyflow_id   │ name     │ expense_id │ created_at│ │ │
│  │  ├──────────────┼──────────┼────────────┼───────────┤ │ │
│  │  │ tok_abc123   │ John Doe │ exp_001    │ 2024-...  │ │ │
│  │  │ tok_def456   │ Jane Doe │ exp_002    │ 2024-...  │ │ │
│  │  └──────────────┴──────────┴────────────┴───────────┘ │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Table: client_names                                  │ │
│  │  ┌──────────────┬──────────┬────────────┬───────────┐ │ │
│  │  │ skyflow_id   │ name     │ expense_id │ created_at│ │ │
│  │  ├──────────────┼──────────┼────────────┼───────────┤ │ │
│  │  │ tok_ghi789   │ Acme Inc │ exp_003    │ 2024-...  │ │ │
│  │  └──────────────┴──────────┴────────────┴───────────┘ │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Table: credit_cards                                  │ │
│  │  ┌──────────────┬─────────────┬────────────┬────────┐ │ │
│  │  │ skyflow_id   │ card_number │ expense_id │ created│ │ │
│  │  ├──────────────┼─────────────┼────────────┼────────┤ │ │
│  │  │ tok_jkl012   │ ****1234    │ exp_004    │ 2024.. │ │ │
│  │  └──────────────┴─────────────┴────────────┴────────┘ │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow: How PII Gets Vaulted

```
┌──────────────┐
│ User uploads │
│   receipt    │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────┐
│ AI extracts data including:  │
│ - Attendee: "John Doe"       │
│ - Attendee: "Jane Smith"     │
│ - Company: "Acme Inc"        │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ PII Detector identifies:     │
│ - 2 employee names           │
│ - 1 client name              │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Skyflow Client vaults data:  │
│                              │
│ INSERT INTO employee_names   │
│   (name, expense_id)         │
│ VALUES                       │
│   ('John Doe', 'exp_123')    │
│                              │
│ Returns: tok_abc123          │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Store tokenized data:        │
│ {                            │
│   "attendee_0_name":         │
│     "tok_abc123",            │
│   "attendee_1_name":         │
│     "tok_def456"             │
│ }                            │
└──────────────────────────────┘
```

## Table Schema Visual

### Table 1: employee_names

```
┌─────────────────────────────────────────────────────────┐
│ Table: employee_names                                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Column: skyflow_id                                      │
│   Type: STRING                                          │
│   Primary Key: YES                                      │
│   Auto-generate: YES                                    │
│   Required: YES                                         │
│                                                         │
│ Column: name                                            │
│   Type: STRING                                          │
│   Required: YES                                         │
│   Redaction: PLAIN_TEXT or MASKED                       │
│   Tokenization: ENABLED                                 │
│   ⚠️  This is the sensitive field!                      │
│                                                         │
│ Column: expense_id                                      │
│   Type: STRING                                          │
│   Required: YES                                         │
│   Links back to the expense record                      │
│                                                         │
│ Column: created_at                                      │
│   Type: STRING                                          │
│   Required: YES                                         │
│   ISO 8601 timestamp                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Table 2: client_names

```
┌─────────────────────────────────────────────────────────┐
│ Table: client_names                                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Column: skyflow_id                                      │
│   Type: STRING                                          │
│   Primary Key: YES                                      │
│   Auto-generate: YES                                    │
│   Required: YES                                         │
│                                                         │
│ Column: name                                            │
│   Type: STRING                                          │
│   Required: YES                                         │
│   Redaction: PLAIN_TEXT or MASKED                       │
│   Tokenization: ENABLED                                 │
│   ⚠️  This is the sensitive field!                      │
│                                                         │
│ Column: expense_id                                      │
│   Type: STRING                                          │
│   Required: YES                                         │
│   Links back to the expense record                      │
│                                                         │
│ Column: created_at                                      │
│   Type: STRING                                          │
│   Required: YES                                         │
│   ISO 8601 timestamp                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Table 3: credit_cards

```
┌─────────────────────────────────────────────────────────┐
│ Table: credit_cards                                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Column: skyflow_id                                      │
│   Type: STRING                                          │
│   Primary Key: YES                                      │
│   Auto-generate: YES                                    │
│   Required: YES                                         │
│                                                         │
│ Column: card_number                                     │
│   Type: STRING                                          │
│   Required: YES                                         │
│   Redaction: CARD_NUMBER or MASKED                      │
│   Tokenization: ENABLED                                 │
│   ⚠️  This is the sensitive field!                      │
│                                                         │
│ Column: expense_id                                      │
│   Type: STRING                                          │
│   Required: YES                                         │
│   Links back to the expense record                      │
│                                                         │
│ Column: created_at                                      │
│   Type: STRING                                          │
│   Required: YES                                         │
│   ISO 8601 timestamp                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Permissions Setup Visual

```
┌─────────────────────────────────────────────────────────┐
│ Service Account: Vignesh Gunda                          │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ├─► Policy 1: Insert PII
                  │   ├─ INSERT on employee_names
                  │   ├─ INSERT on client_names
                  │   └─ INSERT on credit_cards
                  │   └─ Return tokens: YES
                  │
                  └─► Policy 2: Detokenize PII
                      ├─ DETOKENIZE on employee_names
                      ├─ DETOKENIZE on client_names
                      └─ DETOKENIZE on credit_cards
```

## Step-by-Step Checklist

### In Skyflow Console:

```
□ Step 1: Navigate to Schema
  └─ Click "Schema" in left sidebar

□ Step 2: Create employee_names table
  ├─ Click "Create Table"
  ├─ Name: employee_names
  ├─ Add column: skyflow_id (STRING, Primary Key, Auto-generate)
  ├─ Add column: name (STRING, Required, Redaction: PLAIN_TEXT)
  ├─ Add column: expense_id (STRING, Required)
  ├─ Add column: created_at (STRING, Required)
  └─ Click "Save"

□ Step 3: Create client_names table
  ├─ Click "Create Table"
  ├─ Name: client_names
  ├─ Add column: skyflow_id (STRING, Primary Key, Auto-generate)
  ├─ Add column: name (STRING, Required, Redaction: PLAIN_TEXT)
  ├─ Add column: expense_id (STRING, Required)
  ├─ Add column: created_at (STRING, Required)
  └─ Click "Save"

□ Step 4: Create credit_cards table
  ├─ Click "Create Table"
  ├─ Name: credit_cards
  ├─ Add column: skyflow_id (STRING, Primary Key, Auto-generate)
  ├─ Add column: card_number (STRING, Required, Redaction: CARD_NUMBER)
  ├─ Add column: expense_id (STRING, Required)
  ├─ Add column: created_at (STRING, Required)
  └─ Click "Save"

□ Step 5: Navigate to Policies
  └─ Click "Policies" in left sidebar

□ Step 6: Create Insert Policy
  ├─ Click "Create Policy"
  ├─ Name: Service Account Insert PII
  ├─ Service Account: Vignesh Gunda
  ├─ Permission: INSERT on employee_names
  ├─ Permission: INSERT on client_names
  ├─ Permission: INSERT on credit_cards
  ├─ Option: Return tokens on insert (checked)
  └─ Click "Save"

□ Step 7: Create Detokenize Policy
  ├─ Click "Create Policy"
  ├─ Name: Service Account Detokenize PII
  ├─ Service Account: Vignesh Gunda
  ├─ Permission: DETOKENIZE on employee_names
  ├─ Permission: DETOKENIZE on client_names
  ├─ Permission: DETOKENIZE on credit_cards
  └─ Click "Save"

□ Step 8: Test the setup
  └─ Run: node scripts/test-skyflow-setup.js
```

## Common Mistakes to Avoid

### ❌ Wrong table names
```
employee_name   ← Missing 's'
Employee_Names  ← Wrong capitalization
pii_data        ← Wrong table name
```

### ✅ Correct table names
```
employee_names  ← Exactly this
client_names    ← Exactly this
credit_cards    ← Exactly this
```

### ❌ Wrong column names
```
employee_name   ← Should be just "name"
full_name       ← Should be just "name"
credit_card     ← Should be "card_number"
```

### ✅ Correct column names
```
For employee_names: name, expense_id, created_at, skyflow_id
For client_names:   name, expense_id, created_at, skyflow_id
For credit_cards:   card_number, expense_id, created_at, skyflow_id
```

## What Success Looks Like

### Before Setup (Current State):
```
Console Output:
⚠️  Skyflow vaulting tool not available, PII vaulting will be skipped
⚠️  Failed to vault sensitive data: Table not found
```

### After Setup (Goal):
```
Console Output:
✅ PII detected: 2 employee names
✅ Vaulted data successfully
✅ Tokens: tok_abc123, tok_def456
```

## Need Help?

If you get stuck:

1. **Check table names** - Must be exact: `employee_names`, `client_names`, `credit_cards`
2. **Check column names** - Must match exactly (case-sensitive)
3. **Check permissions** - Service account needs INSERT and DETOKENIZE
4. **Run test script** - `node scripts/test-skyflow-setup.js`
5. **Check console logs** - Look for specific error messages

## Summary

You need to create **3 tables** with **4 columns each** and **2 policies**.

Total time: ~10-15 minutes

Once done, run the test script to verify everything works!
