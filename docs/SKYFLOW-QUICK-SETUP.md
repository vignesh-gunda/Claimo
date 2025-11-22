# Skyflow Quick Setup - TL;DR

## 🚀 Quick Start (5 minutes)

### Step 1: Run Setup Script
```bash
npm run setup:skyflow
```

This will verify your connection and show you what tables to create.

### Step 2: Create Tables in Skyflow Studio

Go to: https://manage.skyflowapis-preview.com → Vault: Detect26235 → Schema

**Create 3 tables with these exact names:**

#### Table 1: `employee_names`
```
Fields:
- name (STRING, required)
- expense_id (STRING, required)
- created_at (STRING, optional)
```

#### Table 2: `client_names`
```
Fields:
- name (STRING, required)
- expense_id (STRING, required)
- created_at (STRING, optional)
```

#### Table 3: `credit_cards`
```
Fields:
- card_number (STRING, required)
- expense_id (STRING, required)
- created_at (STRING, optional)
```

### Step 3: Verify
```bash
npm test -- __tests__/skyflow.test.ts
```

All tests should pass ✅

## 📋 Copy-Paste Table Definitions

Use these when creating tables in Skyflow Studio:

### employee_names
- **Field 1**: name | STRING | Required ✅
- **Field 2**: expense_id | STRING | Required ✅
- **Field 3**: created_at | STRING | Optional ❌

### client_names
- **Field 1**: name | STRING | Required ✅
- **Field 2**: expense_id | STRING | Required ✅
- **Field 3**: created_at | STRING | Optional ❌

### credit_cards
- **Field 1**: card_number | STRING | Required ✅
- **Field 2**: expense_id | STRING | Required ✅
- **Field 3**: created_at | STRING | Optional ❌

## ✅ Done!

Your Skyflow vault is ready. The application will now:
- Automatically detect PII in receipts
- Tokenize sensitive data
- Store only tokens in the database

## 📚 Need More Details?

See the full guide: `docs/SKYFLOW-SETUP-GUIDE.md`
