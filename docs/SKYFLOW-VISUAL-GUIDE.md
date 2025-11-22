# Skyflow Visual Setup Guide

## 🎯 Goal

Create a `pii_data` table in your Skyflow vault to store sensitive information.

---

## 📍 Step-by-Step Instructions

### Step 1: Login to Skyflow

1. Go to: **https://skyflow.com**
2. Login with your credentials
3. You should see your vault: **Detect26235**

---

### Step 2: Navigate to Schema

```
Dashboard → Detect26235 Vault → Schema (left sidebar)
```

You should see a page that says "No tables yet" or shows existing tables.

---

### Step 3: Click "Create Table"

Look for a button that says:
- **"+ Create Table"** or
- **"New Table"** or  
- **"Add Table"**

Click it!

---

### Step 4: Configure Table

#### Basic Info

**Table Name:** `pii_data`

**Description:** "Stores personally identifiable information from expense receipts"

---

### Step 5: Add Columns

Click **"Add Column"** for each of these:

#### Column 1: skyflow_id (Primary Key)

```
Name: skyflow_id
Type: STRING
Required: ✅ Yes
Unique: ✅ Yes
Auto-generate: ✅ Yes
```

This is your primary key - Skyflow will auto-generate unique IDs.

---

#### Column 2: expense_id

```
Name: expense_id
Type: STRING
Required: ✅ Yes
Unique: ❌ No
```

Links the PII back to your expense record.

---

#### Column 3: field_name

```
Name: field_name
Type: STRING
Required: ✅ Yes
Unique: ❌ No
```

Stores what type of PII this is (e.g., "employee_name", "credit_card").

---

#### Column 4: field_value

```
Name: field_value
Type: STRING
Required: ✅ Yes
Unique: ❌ No
Redaction: ✅ ENABLED (MASKED or REDACTED)
```

**Important:** Enable redaction on this column! This is where the actual sensitive data goes.

---

#### Column 5: created_at

```
Name: created_at
Type: STRING
Required: ✅ Yes
Unique: ❌ No
```

Timestamp of when the record was created.

---

### Step 6: Save Table

Click **"Create"** or **"Save"** button at the bottom.

Your table is now created!

---

### Step 7: Set Up Policies

#### Navigate to Policies

```
Dashboard → Detect26235 Vault → Policies (left sidebar)
```

#### Create Insert Policy

1. Click **"+ Create Policy"**
2. Fill in:
   ```
   Name: Allow Insert PII
   Service Account: [Select your service account]
   Table: pii_data
   Permissions: INSERT
   ```
3. Click **"Save"**

#### Create Read Policy

1. Click **"+ Create Policy"** again
2. Fill in:
   ```
   Name: Allow Read PII
   Service Account: [Select your service account]
   Table: pii_data
   Permissions: SELECT
   Condition: Only by skyflow_id
   ```
3. Click **"Save"**

---

## ✅ Verification

### Check Your Table

1. Go back to **Schema** tab
2. You should see `pii_data` table listed
3. Click on it to see the 5 columns

### Test Connection

Run this command in your terminal:

```bash
# Test if Skyflow connection works
node -e "console.log('Skyflow Vault ID:', process.env.SKYFLOW_VAULT_ID)"
```

Should output: `Skyflow Vault ID: c4b1c67fb2bc45998692d2df14dd5279`

---

## 🎉 Done!

Your Skyflow vault is now set up! The next time you upload a receipt:

1. If PII is detected (names, credit cards)
2. It will be vaulted in Skyflow
3. Only tokens will be stored in your app
4. No more warning message!

---

## 🤔 Still See the Warning?

If you still see the Skyflow warning after setup:

1. **Restart your dev server:**
   ```bash
   # Stop the server (Ctrl+C)
   npm run dev
   ```

2. **Hard refresh browser:**
   - Windows: `Ctrl + Shift + R`
   - Mac: `Cmd + Shift + R`

3. **Check credentials in .env:**
   - Make sure all SKYFLOW_* variables are set
   - Verify the service account has permissions

---

## 💡 Pro Tip

For most receipts, **no PII is detected**, so Skyflow won't even be called!

The system only vaults data when it finds:
- Employee names in the receipt text
- Client names in item descriptions
- Credit card numbers (last 4 digits)

Your "Farmers India Market" receipt probably has no PII, so Skyflow is optional!

