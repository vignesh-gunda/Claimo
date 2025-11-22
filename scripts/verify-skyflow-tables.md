# Verify Your Skyflow Tables

Since the automated test is having authentication issues, let's verify your setup manually.

## What to Check in Skyflow Console

### 1. Go to Your Vault
- URL: https://skyflow.com (or your Skyflow console)
- Vault: **Detect26235**

### 2. Check Schema Tab

Click on **"Schema"** and verify you have these 3 tables:

#### ✅ Table 1: employee_names
- [ ] Table exists with exact name: `employee_names` (lowercase, plural)
- [ ] Column: `skyflow_id` (STRING, Primary Key, Auto-generate)
- [ ] Column: `name` (STRING, Required)
- [ ] Column: `expense_id` (STRING, Required)
- [ ] Column: `created_at` (STRING, Required)

#### ✅ Table 2: client_names
- [ ] Table exists with exact name: `client_names` (lowercase, plural)
- [ ] Column: `skyflow_id` (STRING, Primary Key, Auto-generate)
- [ ] Column: `name` (STRING, Required)
- [ ] Column: `expense_id` (STRING, Required)
- [ ] Column: `created_at` (STRING, Required)

#### ✅ Table 3: credit_cards
- [ ] Table exists with exact name: `credit_cards` (lowercase, plural)
- [ ] Column: `skyflow_id` (STRING, Primary Key, Auto-generate)
- [ ] Column: `card_number` (STRING, Required)
- [ ] Column: `expense_id` (STRING, Required)
- [ ] Column: `created_at` (STRING, Required)

### 3. Check Policies Tab

Click on **"Policies"** and verify:

#### ✅ Policy 1: INSERT Permission
- [ ] Policy exists (any name is fine)
- [ ] Service Account: "Vignesh Gunda" is selected
- [ ] Permission: INSERT on `employee_names` ✅
- [ ] Permission: INSERT on `client_names` ✅
- [ ] Permission: INSERT on `credit_cards` ✅
- [ ] Option: "Return tokens" is checked ✅
- [ ] Policy is ACTIVE (not disabled)

#### ✅ Policy 2: DETOKENIZE Permission
- [ ] Policy exists (any name is fine)
- [ ] Service Account: "Vignesh Gunda" is selected
- [ ] Permission: DETOKENIZE on `employee_names` ✅
- [ ] Permission: DETOKENIZE on `client_names` ✅
- [ ] Permission: DETOKENIZE on `credit_cards` ✅
- [ ] Policy is ACTIVE (not disabled)

### 4. Common Mistakes

❌ **Wrong table names:**
- `employee_name` (missing 's')
- `Employee_Names` (wrong capitalization)
- `pii_data` (wrong name entirely)

❌ **Wrong column names:**
- `employee_name` instead of `name`
- `full_name` instead of `name`
- `credit_card` instead of `card_number`

❌ **Missing columns:**
- Forgot `skyflow_id`
- Forgot `expense_id`
- Forgot `created_at`

❌ **Wrong permissions:**
- Policy not assigned to "Vignesh Gunda"
- INSERT permission not granted
- "Return tokens" not checked
- Policy is disabled

### 5. Screenshot Your Setup

If possible, take screenshots of:
1. Schema tab showing all 3 tables
2. Each table's column configuration
3. Policies tab showing both policies
4. Each policy's permission configuration

This will help debug if there are still issues!

### 6. Test Manually in Skyflow Console

Try inserting a test record manually:

1. Go to Schema → `employee_names` table
2. Click "Insert Record" or "Add Data"
3. Fill in:
   - `name`: "Test Employee"
   - `expense_id`: "test-123"
   - `created_at`: "2024-11-21T12:00:00Z"
4. Click Save

If this works, your table is set up correctly!

If it fails, check the error message - it will tell you what's wrong.

### 7. Next Steps

Once you've verified everything above:

**Option A: Try the app**
```bash
npm run dev
```

Upload a receipt with attendees and see if it works!

**Option B: Share your findings**

Let me know:
- Are all 3 tables created? ✅ or ❌
- Are all columns correct? ✅ or ❌
- Are both policies created? ✅ or ❌
- Can you manually insert a record? ✅ or ❌

This will help me figure out what's wrong!
