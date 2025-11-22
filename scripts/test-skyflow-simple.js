#!/usr/bin/env node

/**
 * Simple Skyflow Connection Test
 * Tests basic connectivity without TypeScript
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function testSkyflow() {
  console.log('🔍 Testing Skyflow Setup...\n');

  // Step 1: Check environment variables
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
    process.exit(1);
  }

  // Step 2: Check credentials file
  console.log('\n📋 Step 2: Checking credentials file...');
  const fs = require('fs');
  const credentialsPath = path.resolve(__dirname, '../credentials.json');
  
  if (!fs.existsSync(credentialsPath)) {
    console.log(`   ❌ credentials.json not found`);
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

  // Step 3: Test Skyflow SDK
  console.log('\n📋 Step 3: Testing Skyflow SDK...');
  try {
    const { Skyflow, Env, LogLevel } = require('skyflow-node');
    console.log('   ✅ Skyflow SDK loaded successfully');

    // Step 4: Initialize client
    console.log('\n📋 Step 4: Initializing Skyflow client...');
    
    const vaultUrl = process.env.SKYFLOW_VAULT_URL;
    const url = new URL(vaultUrl);
    const clusterId = url.hostname.split('.')[0];
    
    // Check if using preview environment
    const isPreview = vaultUrl.includes('preview');
    console.log(`   Vault URL: ${vaultUrl}`);
    console.log(`   Cluster ID: ${clusterId}`);
    console.log(`   Environment: ${isPreview ? 'PREVIEW' : 'PROD'}`);
    
    const skyflowConfig = {
      vaultConfigs: [
        {
          vaultId: process.env.SKYFLOW_VAULT_ID,
          clusterId: clusterId,
          env: Env.PROD, // Note: Even preview vaults use Env.PROD
          credentials: {
            path: credentialsPath,
          },
        },
      ],
      logLevel: LogLevel.WARN, // Changed to WARN to see more details
    };

    const skyflowClient = new Skyflow(skyflowConfig);
    console.log('   ✅ Skyflow client initialized');

    // Step 5: Test vaulting
    console.log('\n📋 Step 5: Testing data vaulting...');
    
    const { InsertRequest, InsertOptions } = require('skyflow-node');
    
    const testData = [
      {
        name: 'Test Employee ' + Date.now(),
        expense_id: 'test-' + Date.now(),
        created_at: new Date().toISOString(),
      },
    ];

    const insertRequest = new InsertRequest('employee_names', testData);
    const insertOptions = new InsertOptions();
    insertOptions.setReturnTokens(true);

    console.log('   Attempting to insert test record...');
    
    let response;
    try {
      response = await skyflowClient
        .vault(process.env.SKYFLOW_VAULT_ID)
        .insert(insertRequest, insertOptions);
    } catch (insertError) {
      console.log('   ❌ Insert failed with detailed error:');
      console.log('   ', insertError.message);
      if (insertError.error) {
        console.log('   Error details:', JSON.stringify(insertError.error, null, 2));
      }
      throw insertError;
    }

    if (response.insertedFields && response.insertedFields.length > 0) {
      const record = response.insertedFields[0];
      console.log('   ✅ Successfully vaulted data!');
      console.log(`   ✅ Token received: ${record.name ? record.name.substring(0, 20) + '...' : record.skyflowId}`);
      
      // Success!
      console.log('\n✅ All tests passed!');
      console.log('\n🎉 Skyflow is properly configured and working!');
      console.log('\nYour tables are set up correctly:');
      console.log('   ✅ employee_names table exists');
      console.log('   ✅ Permissions are configured');
      console.log('   ✅ Data can be vaulted and tokenized');
      console.log('\nYou can now:');
      console.log('   1. Start your dev server: npm run dev');
      console.log('   2. Upload a receipt with attendees');
      console.log('   3. PII will be automatically vaulted!');
      
    } else {
      console.log('   ⚠️  Insert succeeded but no token returned');
      console.log('   Check that "Return tokens" is enabled in your policy');
    }

  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    console.log('\n💡 Common issues:');
    console.log('   - Table "employee_names" does not exist');
    console.log('   - Service account lacks INSERT permissions');
    console.log('   - Column names are incorrect (should be: name, expense_id, created_at)');
    console.log('   - Policy does not have "Return tokens" enabled');
    console.log('\n📖 Check the setup guide: docs/SKYFLOW-SETUP-COMPLETE-GUIDE.md');
    
    if (error.message.includes('Table')) {
      console.log('\n🔍 Table Error Details:');
      console.log('   Make sure you created a table named exactly: employee_names');
      console.log('   (lowercase, plural, no spaces)');
    }
    
    if (error.message.includes('permission') || error.message.includes('denied')) {
      console.log('\n🔍 Permission Error Details:');
      console.log('   Make sure your service account "Vignesh Gunda" has:');
      console.log('   - INSERT permission on employee_names table');
      console.log('   - "Return tokens" option enabled');
    }
    
    process.exit(1);
  }
}

// Run the test
testSkyflow().catch((error) => {
  console.error('\n❌ Unexpected error:', error.message);
  console.error(error.stack);
  process.exit(1);
});
