# 🔐 Skyflow Vault Setup

## Quick Start (5 minutes)

### 1️⃣ Run Setup Script
```bash
npm run setup:skyflow
```

### 2️⃣ Create Tables in Skyflow Studio

**URL**: https://manage.skyflowapis-preview.com  
**Vault**: Detect26235  
**Location**: Schema → + Create Table

### 3️⃣ Create These 3 Tables

#### 📋 Table 1: `employee_names`
| Field | Type | Required |
|-------|------|----------|
| name | STRING | ✅ Yes |
| expense_id | STRING | ✅ Yes |
| created_at | STRING | ❌ No |

#### 📋 Table 2: `client_names`
| Field | Type | Required |
|-------|------|----------|
| name | STRING | ✅ Yes |
| expense_id | STRING | ✅ Yes |
| created_at | STRING | ❌ No |

#### 📋 Table 3: `credit_cards`
| Field | Type | Required |
|-------|------|----------|
| card_number | STRING | ✅ Yes |
| expense_id | STRING | ✅ Yes |
| created_at | STRING | ❌ No |

### 4️⃣ Verify
```bash
npm test -- __tests__/skyflow.test.ts
```

## 📚 Full Documentation

- **Quick Setup**: `docs/SKYFLOW-QUICK-SETUP.md`
- **Detailed Guide**: `docs/SKYFLOW-SETUP-GUIDE.md`
- **Summary**: `docs/SKYFLOW-SCHEMA-SUMMARY.md`

## ✅ Done!

Your Skyflow vault is ready for PII tokenization! 🎉
