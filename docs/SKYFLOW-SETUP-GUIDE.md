# Skyflow Vault Setup Guide

This guide will help you set up the required tables in your Skyflow vault for the Claimo expense management system.

## Overview

The Claimo application requires three tables in Skyflow to store PII (Personally Identifiable Information):

1. **employee_names** - Stores employee names found in receipts
2. **client_names** - Stores client/customer names found in receipts
3. **credit_cards** - Stores credit card numbers found in receipts

## Prerequisites

- ✅ Skyflow account created
- ✅ Vault created (Detect26235)
- ✅ Service account credentials configured
- ✅ Environment variables set in `.env`

## Method 1: Create Tables via Skyflow Studio (Recommended)

### Step 1: Access Skyflow Studio

1. Go to: https://manage.skyflowapis-preview.com
2. Log in with your Skyflow credentials
3. Navigate to your vault: **Detect26235**

### Step 2: Create Table 1 - employee_names

1. Click **"Schema"** in the left sidebar
2. Click **"+ Create Table"** button
3. Enter table details:
   - **Table Name**: `employee_names`
   - **Description**: Stores employee names from expense receipts

4. Add fields by clicking **"+ Add Field"**:

   **Field 1:**
   - Name: `name`
   - Type: `STRING`
   - Required: ✅ Yes
   - Description: Employee name extracted from receipt

   **Field 2:**
   - Name: `expense_id`
   - Type: `STRING`
   - Required: ✅ Yes
   - Description: Associated expense ID for tracking

   **Field 3:**
   - Name: `created_at`
   - Type: `STRING`
   - Required: ❌ No
   - Description: ISO 8601 timestamp when record was created

5. Click **"Create Table"**

### Step 3: Create Table 2 - client_names

1. Click **"+ Create Table"** again
2. Enter table details:
   - **Table Name**: `client_names`
   - **Description**: Stores client/customer names from expense receipts

3. Add fields:

   **Field 1:**
   - Name: `name`
   - Type: `STRING`
   - Required: ✅ Yes
   - Description: Client or customer name extracted from receipt

   **Field 2:**
   - Name: `expense_id`
   - Type: `STRING`
   - Required: ✅ Yes
   - Description: Associated expense ID for tracking

   **Field 3:**
   - Name: `created_at`
   - Type: `STRING`
   - Required: ❌ No
   - Description: ISO 8601 timestamp when record was created

4. Click **"Create Table"**

### Step 4: Create Table 3 - credit_cards

1. Click **"+ Create Table"** again
2. Enter table details:
   - **Table Name**: `credit_cards`
   - **Description**: Stores credit card numbers from expense receipts

3. Add fields:

   **Field 1:**
   - Name: `card_number`
   - Type: `STRING`
   - Required: ✅ Yes
   - Description: Credit card number (full or last 4 digits)

   **Field 2:**
   - Name: `expense_id`
   - Type: `STRING`
   - Required: ✅ Yes
   - Description: Associated expense ID for tracking

   **Field 3:**
   - Name: `created_at`
   - Type: `STRING`
   - Required: ❌ No
   - Description: ISO 8601 timestamp when record was created

4. Click **"Create Table"**

### Step 5: Verify Tables

1. Go to **"Schema"** in the left sidebar
2. You should see all three tables:
   - ✅ employee_names
   - ✅ client_names
   - ✅ credit_cards

## Method 2: Using the Setup Script

We've provided a TypeScript setup script that will guide you through the process:

```bash
# Run the setup script
npx ts-node scripts/setup-skyflow-schema.ts
```

The script will:
- ✅ Verify your Skyflow connection
- ✅ Display the table schemas you need to create
- ✅ Provide step-by-step instructions
- ✅ Test the connection

**Note**: The Skyflow Node SDK doesn't support programmatic table creation, so you'll still need to create the tables manually in Skyflow Studio. The script helps verify your setup.

## Method 3: Using the Schema JSON File

We've provided a JSON schema file at `scripts/skyflow-schema.json` that contains all the table definitions. You can use this as a reference when creating tables in Skyflow Studio.

## Verification

After creating the tables, verify your setup:

### 1. Check Tables in Skyflow Studio

- Navigate to **Schema** in Skyflow Studio
- Confirm all three tables exist
- Verify each table has the correct fields

### 2. Test with the Application

Run a simple test to verify the integration:

```bash
# Run the Skyflow unit tests
npm test -- __tests__/skyflow.test.ts
```

All tests should pass ✅

### 3. Test PII Detection

The application will automatically:
- Detect PII in receipt data
- Route it to the correct table
- Tokenize the sensitive information
- Store only tokens in the application database

## Table Schema Reference

### employee_names
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | STRING | Yes | Employee name from receipt |
| expense_id | STRING | Yes | Associated expense ID |
| created_at | STRING | No | ISO 8601 timestamp |

### client_names
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | STRING | Yes | Client/customer name from receipt |
| expense_id | STRING | Yes | Associated expense ID |
| created_at | STRING | No | ISO 8601 timestamp |

### credit_cards
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| card_number | STRING | Yes | Credit card number |
| expense_id | STRING | Yes | Associated expense ID |
| created_at | STRING | No | ISO 8601 timestamp |

## Troubleshooting

### Issue: Can't access Skyflow Studio

**Solution**: Verify you're using the correct URL:
- Preview environment: https://manage.skyflowapis-preview.com
- Production environment: https://manage.skyflowapis.com

### Issue: Tables not appearing in application

**Solution**: 
1. Verify table names match exactly (case-sensitive)
2. Check that all required fields are present
3. Restart your application: `npm run dev`

### Issue: Authentication errors

**Solution**:
1. Verify `credentials.json` is in the project root
2. Check that environment variables are set correctly
3. Ensure service account has vault access permissions

## Security Best Practices

1. **Never commit credentials**: The `credentials.json` file is in `.gitignore`
2. **Rotate keys regularly**: Update service account keys periodically
3. **Monitor access**: Review Skyflow audit logs regularly
4. **Limit permissions**: Service account should only have necessary permissions

## Next Steps

After setting up the tables:

1. ✅ Tables created in Skyflow
2. ✅ Run the application: `npm run dev`
3. ✅ Test with sample receipts
4. ✅ Verify PII is being tokenized
5. ✅ Check Skyflow Studio to see tokenized data

## Support

If you encounter issues:

1. Check the [Skyflow Documentation](https://docs.skyflow.com)
2. Review the application logs
3. Verify environment variables are correct
4. Test connection with the setup script

## Summary

You've successfully set up the Skyflow vault schema! The application is now ready to:
- ✅ Detect PII in expense receipts
- ✅ Tokenize sensitive information
- ✅ Store tokens securely
- ✅ Retrieve original values when needed

Your expense management system is now compliant and secure! 🎉
