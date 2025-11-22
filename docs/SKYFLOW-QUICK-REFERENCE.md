# Skyflow Setup - Quick Reference Card

## 🎯 Your Mission

Create 3 tables in Skyflow console with exact names and columns.

---

## 📋 Table 1: employee_names

| Column | Type | Settings |
|--------|------|----------|
| `skyflow_id` | STRING | Primary Key, Auto-generate ✅ |
| `name` | STRING | Required ✅, Redaction: PLAIN_TEXT |
| `expense_id` | STRING | Required ✅ |
| `created_at` | STRING | Required ✅ |

---

## 📋 Table 2: client_names

| Column | Type | Settings |
|--------|------|----------|
| `skyflow_id` | STRING | Primary Key, Auto-generate ✅ |
| `name` | STRING | Required ✅, Redaction: PLAIN_TEXT |
| `expense_id` | STRING | Required ✅ |
| `created_at` | STRING | Required ✅ |

---

## 📋 Table 3: credit_cards

| Column | Type | Settings |
|--------|------|----------|
| `skyflow_id` | STRING | Primary Key, Auto-generate ✅ |
| `card_number` | STRING | Required ✅, Redaction: CARD_NUMBER |
| `expense_id` | STRING | Required ✅ |
| `created_at` | STRING | Required ✅ |

---

## 🔐 Policies Needed

### Policy 1: Insert
- **Name:** Service Account Insert PII
- **Service Account:** Vignesh Gunda
- **Permissions:**
  - INSERT on `employee_names`
  - INSERT on `client_names`
  - INSERT on `credit_cards`
- **Options:** Return tokens ✅

### Policy 2: Detokenize
- **Name:** Service Account Detokenize PII
- **Service Account:** Vignesh Gunda
- **Permissions:**
  - DETOKENIZE on `employee_names`
  - DETOKENIZE on `client_names`
  - DETOKENIZE on `credit_cards`

---

## ✅ Test After Setup

```bash
node scripts/test-skyflow-setup.js
```

Expected output:
```
✅ All tests passed!
🎉 Skyflow is properly configured and working!
```

---

## 🚨 Critical: Exact Names Required

Table names (case-sensitive):
- ✅ `employee_names`
- ✅ `client_names`
- ✅ `credit_cards`

Column names (case-sensitive):
- ✅ `skyflow_id`
- ✅ `name` (for employee_names and client_names)
- ✅ `card_number` (for credit_cards)
- ✅ `expense_id`
- ✅ `created_at`

---

## 📍 Where to Go

1. **Skyflow Console:** https://skyflow.com
2. **Your Vault:** Detect26235
3. **Schema Tab:** Create tables here
4. **Policies Tab:** Create permissions here

---

## ⏱️ Time Estimate

- Create 3 tables: ~5 minutes
- Create 2 policies: ~3 minutes
- Test setup: ~1 minute
- **Total: ~10 minutes**

---

## 💡 Pro Tips

1. **Copy-paste table names** - Don't type them manually
2. **Use PLAIN_TEXT redaction** - Easiest to start with
3. **Test after each table** - Catch errors early
4. **Check service account name** - Must match exactly

---

## 🆘 If Something Goes Wrong

Run the test script to see specific errors:
```bash
node scripts/test-skyflow-setup.js
```

Common errors:
- "Table not found" → Check table names (case-sensitive!)
- "Permission denied" → Check policies are created and active
- "Column not found" → Check column names match exactly

---

## 📚 Full Guides Available

- **Complete Guide:** `docs/SKYFLOW-SETUP-COMPLETE-GUIDE.md`
- **Visual Guide:** `docs/SKYFLOW-VISUAL-SETUP.md`
- **Purpose & Necessity:** `docs/SKYFLOW-PURPOSE-AND-NECESSITY.md`

---

## 🎉 After Setup

Your app will:
- ✅ Vault attendee names automatically
- ✅ Vault client names if detected
- ✅ Vault credit card numbers if detected
- ✅ No more warnings in console
- ✅ Full PII compliance (GDPR, HIPAA)

---

**Good luck! You got this! 🚀**
