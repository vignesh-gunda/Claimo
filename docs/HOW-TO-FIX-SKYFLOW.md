# How to Fix Your Skyflow Error

## Current Situation

✅ **Your credentials are configured correctly!**
- Vault ID, URL, service account - all set up
- credentials.json file is valid
- Environment variables are correct

❌ **What's missing:**
- The 3 tables in Skyflow console
- Permissions for your service account

## The Error You're Seeing

```
⚠️  Skyflow vaulting tool not available, PII vaulting will be skipped
```

or

```
Failed to vault sensitive data: Table not found
```

## The Fix (10 minutes)

### Step 1: Go to Skyflow Console

1. Open: https://skyflow.com
2. Log in
3. Select vault: **Detect26235**
4. Click **"Schema"** tab

### Step 2: Create 3 Tables

Click "Create Table" three times and create these exact tables:

#### Table 1: `employee_names`
- Column: `skyflow_id` (STRING, Primary Key, Auto-generate)
- Column: `name` (STRING, Required, Redaction: PLAIN_TEXT)
- Column: `expense_id` (STRING, Required)
- Column: `created_at` (STRING, Required)

#### Table 2: `client_names`
- Column: `skyflow_id` (STRING, Primary Key, Auto-generate)
- Column: `name` (STRING, Required, Redaction: PLAIN_TEXT)
- Column: `expense_id` (STRING, Required)
- Column: `created_at` (STRING, Required)

#### Table 3: `credit_cards`
- Column: `skyflow_id` (STRING, Primary Key, Auto-generate)
- Column: `card_number` (STRING, Required, Redaction: CARD_NUMBER)
- Column: `expense_id` (STRING, Required)
- Column: `created_at` (STRING, Required)

### Step 3: Set Up Permissions

Click **"Policies"** tab

#### Create Policy 1: Insert
- Name: "Service Account Insert PII"
- Service Account: "Vignesh Gunda"
- Permissions:
  - INSERT on employee_names ✅
  - INSERT on client_names ✅
  - INSERT on credit_cards ✅
- Return tokens: ✅

#### Create Policy 2: Detokenize
- Name: "Service Account Detokenize PII"
- Service Account: "Vignesh Gunda"
- Permissions:
  - DETOKENIZE on employee_names ✅
  - DETOKENIZE on client_names ✅
  - DETOKENIZE on credit_cards ✅

### Step 4: Test It

Run this command:
```bash
node scripts/test-skyflow-setup.js
```

You should see:
```
✅ All tests passed!
🎉 Skyflow is properly configured and working!
```

### Step 5: Try Your App

```bash
npm run dev
```

Upload a receipt with attendees - no more Skyflow warnings!

---

## Important Notes

### Table Names Must Be EXACT
- ✅ `employee_names` (lowercase, plural)
- ❌ `employee_name` (missing s)
- ❌ `Employee_Names` (wrong case)

### Column Names Must Be EXACT
- ✅ `name` (for employee_names and client_names)
- ✅ `card_number` (for credit_cards)
- ❌ `employee_name` (wrong)
- ❌ `credit_card` (wrong)

### Service Account Name
- Must be: "Vignesh Gunda" (your service account)

---

## Detailed Guides

I've created several guides to help you:

1. **Quick Reference** (fastest): `docs/SKYFLOW-QUICK-REFERENCE.md`
2. **Complete Guide** (detailed): `docs/SKYFLOW-SETUP-COMPLETE-GUIDE.md`
3. **Visual Guide** (diagrams): `docs/SKYFLOW-VISUAL-SETUP.md`

Pick whichever style works best for you!

---

## Alternative: Skip Skyflow

If you don't want to set up Skyflow right now, that's fine!

Your app works perfectly without it:
- ✅ Receipt upload works
- ✅ AI extraction works
- ✅ Fraud detection works
- ✅ Policy validation works

The only difference:
- ⚠️ Attendee names stored in plain text (not tokenized)
- ⚠️ Warning message in console

For development/testing, this is totally acceptable!

---

## Summary

**To fix Skyflow:**
1. Create 3 tables in Skyflow console (10 min)
2. Create 2 policies (3 min)
3. Test with script (1 min)

**To skip Skyflow:**
- Do nothing! App works fine without it.

Your choice! 🚀

---

## Need Help?

If you get stuck:
1. Check the detailed guides above
2. Run the test script to see specific errors
3. Double-check table and column names (case-sensitive!)
4. Verify service account has permissions

The test script will tell you exactly what's wrong!
