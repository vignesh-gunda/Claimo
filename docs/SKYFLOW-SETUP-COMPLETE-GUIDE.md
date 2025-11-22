# Complete Skyflow Setup Guide

## Your Skyflow Configuration

**Vault Name:** Detect26235  
**Vault ID:** `c4b1c67fb2bc45998692d2df14dd5279`  
**Vault URL:** `https://va37da9658141.vault.skyflowapis-preview.com`  
**Service Account:** Vignesh Gunda

✅ Your credentials are already configured correctly!

---

## What You Need to Do in Skyflow Console

Your code expects **3 separate tables** for different types of PII. Here's exactly what to create:

---

## Step 1: Access Your Skyflow Vault

1. Go to: **https://skyflow.com** (or your Skyflow console URL)
2. Log in with your account
3. Navigate to your vault: **Detect26235**
4. Click on **"Schema"** in the left sidebar

---

## Step 2: Create Table 1 - Employee Names

### Click "Create Table"

**Table Name:** `employee_names`

**Columns:**

| Column Name | Data Type | Required | Unique | Redaction | Notes |
|------------|-----------|----------|--------|-----------|-------|
| `skyflow_id` | STRING | ✅ Yes | ✅ Yes | None | Primary key (auto-generated) |
| `name` | STRING | ✅ Yes | ❌ No | ✅ PLAIN_TEXT | The employee name |
| `expense_id` | STRING | ✅ Yes | ❌ No | None | Links to expense |
| `created_at` | STRING | ✅ Yes | ❌ No | None | ISO timestamp |

### Important Settings:
- **Primary Key:** `skyflow_id` (check "Auto-generate")
- **Redaction on `name` field:** Enable redaction, set to PLAIN_TEXT or MASKED
- **Tokenization:** Enable tokenization on the `name` field

---

## Step 3: Create Table 2 - Client Names

### Click "Create Table" again

**Table Name:** `client_names`

**Columns:**

| Column Name | Data Type | Required | Unique | Redaction | Notes |
|------------|-----------|----------|--------|-----------|-------|
| `skyflow_id` | STRING | ✅ Yes | ✅ Yes | None | Primary key (auto-generated) |
| `name` | STRING | ✅ Yes | ❌ No | ✅ PLAIN_TEXT | The client/customer name |
| `expense_id` | STRING | ✅ Yes | ❌ No | None | Links to expense |
| `created_at` | STRING | ✅ Yes | ❌ No | None | ISO timestamp |

### Important Settings:
- **Primary Key:** `skyflow_id` (check "Auto-generate")
- **Redaction on `name` field:** Enable redaction, set to PLAIN_TEXT or MASKED
- **Tokenization:** Enable tokenization on the `name` field

---

## Step 4: Create Table 3 - Credit Cards

### Click "Create Table" again

**Table Name:** `credit_cards`

**Columns:**

| Column Name | Data Type | Required | Unique | Redaction | Notes |
|------------|-----------|----------|--------|-----------|-------|
| `skyflow_id` | STRING | ✅ Yes | ✅ Yes | None | Primary key (auto-generated) |
| `card_number` | STRING | ✅ Yes | ❌ No | ✅ CARD_NUMBER | Credit card number or last 4 |
| `expense_id` | STRING | ✅ Yes | ❌ No | None | Links to expense |
| `created_at` | STRING | ✅ Yes | ❌ No | None | ISO timestamp |

### Important Settings:
- **Primary Key:** `skyflow_id` (check "Auto-generate")
- **Redaction on `card_number` field:** Enable redaction, set to CARD_NUMBER or MASKED
- **Tokenization:** Enable tokenization on the `card_number` field

---

## Step 5: Configure Access Policies

After creating all three tables, you need to grant your service account permissions.

### Navigate to Policies

1. Click on **"Policies"** in the left sidebar
2. Click **"Create Policy"**

### Policy 1: Allow Insert

**Policy Name:** `Service Account Insert PII`

**Service Account:** Select "Vignesh Gunda" (your service account)

**Permissions:**
- ✅ **INSERT** on table `employee_names`
- ✅ **INSERT** on table `client_names`
- ✅ **INSERT** on table `credit_cards`

**Options:**
- ✅ Check "Return tokens on insert"

Click **Save**

### Policy 2: Allow Detokenize

**Policy Name:** `Service Account Detokenize PII`

**Service Account:** Select "Vignesh Gunda" (your service account)

**Permissions:**
- ✅ **DETOKENIZE** on table `employee_names`
- ✅ **DETOKENIZE** on table `client_names`
- ✅ **DETOKENIZE** on table `credit_cards`

Click **Save**

---

## Step 6: Test the Connection

After setting up the tables and policies, test if everything works:

```bash
# Start your dev server
npm run dev
```

Then upload a receipt with attendee information. Check the console logs - you should see:

✅ **Success:** No Skyflow errors
✅ **PII vaulted:** Attendee names are tokenized

---

## Troubleshooting

### Error: "Table not found"
- Make sure table names are **exactly**: `employee_names`, `client_names`, `credit_cards`
- Table names are case-sensitive!

### Error: "Permission denied"
- Check that your service account has INSERT and DETOKENIZE permissions
- Make sure the policies are active (not disabled)

### Error: "Invalid credentials"
- Your credentials look correct, but verify the `credentials.json` file exists
- Check that the private key is valid

### Error: "Column not found"
- Make sure each table has the exact column names: `name` (or `card_number`), `expense_id`, `created_at`
- Column names are case-sensitive!

---

## Quick Checklist

Use this checklist as you set up:

- [ ] Table `employee_names` created with columns: `skyflow_id`, `name`, `expense_id`, `created_at`
- [ ] Table `client_names` created with columns: `skyflow_id`, `name`, `expense_id`, `created_at`
- [ ] Table `credit_cards` created with columns: `skyflow_id`, `card_number`, `expense_id`, `created_at`
- [ ] Redaction enabled on `name` fields (employee_names, client_names)
- [ ] Redaction enabled on `card_number` field (credit_cards)
- [ ] Policy created: INSERT permissions for all 3 tables
- [ ] Policy created: DETOKENIZE permissions for all 3 tables
- [ ] Service account "Vignesh Gunda" assigned to both policies
- [ ] Tested by uploading a receipt with attendees

---

## What Happens After Setup

Once Skyflow is properly configured:

1. **Attendee names** from meal expenses → vaulted in `employee_names` table
2. **Client names** detected in receipts → vaulted in `client_names` table
3. **Credit card numbers** detected → vaulted in `credit_cards` table

The actual sensitive data is replaced with tokens like:
```
"attendee_0_name": "tok_abc123xyz..."
```

This ensures PII compliance (GDPR, HIPAA, etc.)!

---

## Alternative: Keep Skyflow Optional

If you don't want to set up Skyflow right now, **that's totally fine!**

The system works perfectly without it:
- ✅ Receipt upload works
- ✅ AI extraction works
- ✅ Fraud detection works
- ✅ Policy validation works

The only difference:
- ⚠️ Attendee names are stored in plain text (not tokenized)
- ⚠️ You'll see a warning in console logs

For development/testing, this is completely acceptable!

---

## Summary

**To enable Skyflow:**
1. Create 3 tables in Skyflow console (employee_names, client_names, credit_cards)
2. Set up INSERT and DETOKENIZE policies
3. Test by uploading a receipt

**To skip Skyflow:**
- Do nothing! The app works fine without it.

Your choice! 🚀
