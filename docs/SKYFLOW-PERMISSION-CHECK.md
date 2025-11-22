# Skyflow Permission Checklist

## The Error You're Seeing

```
Skyflow vaulting failed: fetch failed
```

This is a **400 Bad Request** error, which almost always means a **permissions issue** in Skyflow.

---

## What to Check in Skyflow Console

### Step 1: Go to Policies Tab

1. Open your Skyflow console
2. Navigate to your vault: **Detect26235**
3. Click on **"Policies"** tab

### Step 2: Verify INSERT Policy Exists

Look for a policy that grants INSERT permissions. It might be named:
- "Service Account Insert PII"
- "Allow Insert"
- Or any custom name

**Click on this policy** and verify:

#### ✅ Service Account
- [ ] Service Account selected: **"Vignesh Gunda"** (must match exactly)
- [ ] Service Account is **ACTIVE** (not disabled)

#### ✅ Permissions
- [ ] **INSERT** permission on table: `employee_names`
- [ ] **INSERT** permission on table: `client_names`
- [ ] **INSERT** permission on table: `credit_cards`

#### ✅ Options
- [ ] **"Return tokens"** option is **CHECKED** ⚠️ THIS IS CRITICAL!
- [ ] **"Tokenization"** is enabled

#### ✅ Policy Status
- [ ] Policy is **ACTIVE** (toggle should be ON/green)
- [ ] Policy is not in "Draft" mode

---

### Step 3: Check Service Account Status

1. Go to **"Settings"** or **"Service Accounts"** tab
2. Find service account: **"Vignesh Gunda"**

Verify:
- [ ] Status is **ACTIVE**
- [ ] Not expired
- [ ] Has the correct Client ID: `f2c6da6d99fb4b1181fe1d513c18c409`

---

### Step 4: Test Manual Insert

Let's test if YOU can insert data manually:

1. Go to **Schema** → **`employee_names`** table
2. Click **"Insert Record"** or **"Add Data"**
3. Try to insert:
   - `name`: "Test Employee"
   - `expense_id`: "test-123"
   - `created_at`: "2024-11-21T12:00:00Z"
4. Click **Save**

**What happens?**

✅ **If it works:** Your table is fine, but service account permissions are wrong
❌ **If it fails:** Check the error message - it will tell you what's wrong

---

### Step 5: Common Permission Issues

#### Issue: "Return tokens" not checked

**Symptom:** Insert succeeds but no token is returned

**Fix:**
1. Go to Policies → Your INSERT policy
2. Find the "Options" or "Advanced" section
3. Check the box for **"Return tokens"**
4. Save the policy

#### Issue: Service account not assigned

**Symptom:** 403 Forbidden or 400 Bad Request

**Fix:**
1. Go to Policies → Your INSERT policy
2. In the "Service Accounts" section
3. Make sure **"Vignesh Gunda"** is selected
4. Save the policy

#### Issue: Wrong table names in policy

**Symptom:** 404 Not Found or 400 Bad Request

**Fix:**
1. Go to Policies → Your INSERT policy
2. Check that table names are EXACTLY:
   - `employee_names` (not Employee_Names or employee_name)
   - `client_names`
   - `credit_cards`
3. Case-sensitive!

#### Issue: Policy is disabled

**Symptom:** 403 Forbidden

**Fix:**
1. Go to Policies → Your INSERT policy
2. Look for an "Enable/Disable" toggle
3. Make sure it's **ENABLED** (green/on)

---

## Screenshot Request

If possible, take screenshots of:

1. **Policies tab** - showing all policies
2. **Your INSERT policy** - showing:
   - Service account selection
   - Table permissions
   - "Return tokens" option
   - Policy status (active/disabled)

This will help me see exactly what's configured!

---

## Alternative: Make Skyflow Optional (Temporary)

If you want to test the rest of the app while we debug Skyflow:

The system is already designed to work without Skyflow. The error you're seeing is blocking submission, but we can make it non-blocking temporarily.

Let me know if you want me to make Skyflow failures non-blocking so you can test the rest of the app!

---

## What to Report Back

Please check the items above and let me know:

1. **Do you have an INSERT policy?** Yes/No
2. **Is "Vignesh Gunda" selected in the policy?** Yes/No
3. **Is "Return tokens" checked?** Yes/No
4. **Is the policy ACTIVE (not disabled)?** Yes/No
5. **Can you manually insert a record in the table?** Yes/No/Error message

This will help me pinpoint the exact issue!
