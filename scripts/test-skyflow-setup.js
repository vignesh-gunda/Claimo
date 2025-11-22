#!/usr/bin/env node

/**
 * Skyflow Setup Verification Script
 * Tests if Skyflow tables and permissions are configured correctly
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function testSkyflowSetup() {
  console.log('🔍 Testing Skyflow Setup...\n');

  // Check environment variables
  console.log('📋 Step 1: Checking environment variables...');
  const requiredVars = [
    'SKYFLOW_VAULT_ID',
    'SKYFLOW_VAULT_URL',
    'SKYFLOW_CLIENT_ID',
    'SKYFLOW_KEY_ID',
    'SKYFLOW_TOKEN_URI',
  ];

  let allVarsPresent = true;
  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      console.log(`   ❌ Missing: ${varName}`);
      allVarsPresent = false;
    } else {
      console.log(`   ✅ Found: ${varName}`);
    }
  }

  if (!allVarsPresent) {
    console.log('\n❌ Some environment variables are missing!');
    console.log('   Check your .env file.');
    process.exit(1);
  }

  // Check credentials file
  console.log('\n📋 Step 2: Checking credentials file...');
  const fs = require('fs');
  const credentialsPath = path.resolve(__dirname, '../credentials.json');
  
  if (!fs.existsSync(credentialsPath)) {
    console.log(`   ❌ credentials.json not found at: ${credentialsPath}`);
    process.exit(1);
  }

  try {
    const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
    if (!credentials.privateKey) {
      console.log('   ❌ credentials.json missing privateKey');
      process.exit(1);
    }
    console.log('   ✅ credentials.json is valid');
  } catch (error) {
    console.log(`   ❌ credentials.json is invalid: ${error.message}`);
    process.exit(1);
  }

  // Try to initialize Skyflow client
  console.log('\n📋 Step 3: Testing Skyflow connection...');
  try {
    const { initializeSkyflowClient } = require('../lib/skyflow/client.ts');
    const client = initializeSkyflowClient();
    console.log('   ✅ Skyflow client initialized successfully');
  } catch (error) {
    console.log(`   ❌ Failed to initialize Skyflow client:`);
    console.log(`      ${error.message}`);
    console.log('\n💡 This might mean:');
    console.log('   - Credentials are invalid');
    console.log('   - Vault ID or URL is incorrect');
    console.log('   - Service account permissions are not set');
    process.exit(1);
  }

  // Try to vault test data
  console.log('\n📋 Step 4: Testing data vaulting...');
  try {
    const { vaultData } = require('../lib/skyflow/client.ts');
    
    const testData = {
      employeeName_0: 'Test Employee',
    };

    console.log('   Attempting to vault test data...');
    const tokens = await vaultData(testData, 'test-expense-' + Date.now());
    
    if (tokens.employeeName_0) {
      console.log('   ✅ Successfully vaulted data!');
      console.log(`   Token received: ${tokens.employeeName_0.substring(0, 20)}...`);
    } else {
      console.log('   ⚠️  Vaulting succeeded but no token returned');
      console.log('   This might mean the table schema is incorrect');
    }
  } catch (error) {
    console.log(`   ❌ Failed to vault data:`);
    console.log(`      ${error.message}`);
    console.log('\n💡 This likely means:');
    console.log('   - Tables are not created (employee_names, client_names, credit_cards)');
    console.log('   - Service account does not have INSERT permissions');
    console.log('   - Table schema is incorrect (missing columns)');
    console.log('\n📖 Follow the setup guide: docs/SKYFLOW-SETUP-COMPLETE-GUIDE.md');
    process.exit(1);
  }

  // Success!
  console.log('\n✅ All tests passed!');
  console.log('\n🎉 Skyflow is properly configured and working!');
  console.log('\nYou can now:');
  console.log('   1. Start your dev server: npm run dev');
  console.log('   2. Upload a receipt with attendees');
  console.log('   3. Check that PII is vaulted (no warnings in console)');
}

// Run the test
testSkyflowSetup().catch((error) => {
  console.error('\n❌ Unexpected error:', error);
  process.exit(1);
});
