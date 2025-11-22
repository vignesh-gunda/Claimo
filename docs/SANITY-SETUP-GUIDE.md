# Sanity Policy Setup Guide

## Quick Setup Using Sanity Vision

### Step 1: Access Vision Tool

1. In your Sanity console (where you are now)
2. Click on **"API"** in the top menu
3. Look for **"Vision"** or **"Query"** tab
4. This opens a query editor where you can create documents

### Step 2: Create Policies Using Vision

Copy and paste this query into the Vision editor:

```groq
// Create a policy for Engineering / Meals & Entertainment
{
  "_type": "expensePolicy",
  "department": "Engineering",
  "category": "Meals & Entertainment",
  "limit": 100,
  "autoApproveThreshold": 75,
  "requiresJustification": false,
  "requiredFields": ["vendor", "date", "totalAmount"],
  "allowed": true,
  "version": 1,
  "effectiveDate": now()
}
```

Then click **"Create"** or **"Execute"**

### Step 3: Create More Policies

Repeat for each category. Here are all the policies you need:

#### Engineering - Travel
```groq
{
  "_type": "expensePolicy",
  "department": "Engineering",
  "category": "Travel",
  "limit": 500,
  "autoApproveThreshold": 300,
  "requiresJustification": true,
  "requiredFields": ["vendor", "date", "totalAmount"],
  "allowed": true,
  "version": 1,
  "effectiveDate": now()
}
```

#### Engineering - Office Supplies
```groq
{
  "_type": "expensePolicy",
  "department": "Engineering",
  "category": "Office Supplies",
  "limit": 200,
  "autoApproveThreshold": 150,
  "requiresJustification": false,
  "requiredFields": ["vendor", "date", "totalAmount"],
  "allowed": true,
  "version": 1,
  "effectiveDate": now()
}
```

#### Engineering - Personal Care
```groq
{
  "_type": "expensePolicy",
  "department": "Engineering",
  "category": "Personal Care",
  "limit": 50,
  "autoApproveThreshold": 30,
  "requiresJustification": false,
  "requiredFields": ["vendor", "date", "totalAmount"],
  "allowed": true,
  "version": 1,
  "effectiveDate": now()
}
```

#### Engineering - Other
```groq
{
  "_type": "expensePolicy",
  "department": "Engineering",
  "category": "Other",
  "limit": 100,
  "autoApproveThreshold": 50,
  "requiresJustification": true,
  "requiredFields": ["vendor", "date", "totalAmount"],
  "allowed": true,
  "version": 1,
  "effectiveDate": now()
}
```

---

## Alternative: Use the Script (Easier!)

### Step 1: Get API Token

1. In Sanity console, click **"API"** → **"Tokens"**
2. Click **"Add API token"**
3. Name: `Claimo Backend`
4. Permissions: **Editor**
5. Click **"Add token"**
6. **Copy the token** (you won't see it again!)

### Step 2: Add Token to .env

Open your `.env` file and add:

```bash
SANITY_TOKEN=your-token-here
```

### Step 3: Run the Script

```bash
node scripts/create-sample-policies.js
```

This will create all 10 policies automatically!

---

## Verify Policies Were Created

### Option 1: Check in Datasets

1. Go to **Datasets** tab
2. Click on **"production"**
3. Should show **"10 documents"** or similar

### Option 2: Query in Vision

Run this query:

```groq
*[_type == "expensePolicy"] {
  department,
  category,
  limit,
  autoApproveThreshold
}
```

Should return all your policies.

---

## Policy Explanation

| Field | Description |
|-------|-------------|
| `department` | Which department this applies to (e.g., "Engineering") |
| `category` | Expense type (e.g., "Meals & Entertainment") |
| `limit` | Maximum allowed amount |
| `autoApproveThreshold` | Auto-approve if under this amount |
| `requiresJustification` | Whether user must explain the expense |
| `requiredFields` | Fields that must be filled |
| `allowed` | Whether this category is allowed |

---

## What Happens After Setup

Once policies are created:

1. ✅ App will fetch real policies from Sanity
2. ✅ No more "policy not found" errors
3. ✅ You can customize limits per department
4. ✅ You can add new departments/categories

---

## Note: Default Policies Still Work!

Even without setting up Sanity, the app now uses **default policies** as a fallback:

- Meals & Entertainment: $100 / $75
- Travel: $500 / $300
- Office Supplies: $200 / $150
- Personal Care: $50 / $30
- Other: $100 / $50

So the app works either way! Setting up Sanity just lets you customize the policies.

