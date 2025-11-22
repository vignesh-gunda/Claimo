#!/usr/bin/env node

/**
 * Direct Skyflow API Test
 * Makes a direct HTTP request to test table access
 */

const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function getAccessToken() {
  const credentials = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../credentials.json'), 'utf8')
  );

  const tokenUrl = process.env.SKYFLOW_TOKEN_URI;
  
  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: credentials.clientID,
      client_secret: credentials.privateKey,
      key_id: credentials.keyID,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get access token: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data.accessToken || data.access_token;
}

async function testDirectInsert() {
  console.log('🔍 Testing Skyflow with Direct API Call...\n');

  try {
    // Step 1: Get access token
    console.log('📋 Step 1: Getting access token...');
    const accessToken = await getAccessToken();
    console.log('   ✅ Access token obtained');

    // Step 2: Try to insert data
    console.log('\n📋 Step 2: Attempting to insert test data...');
    
    const vaultUrl = process.env.SKYFLOW_VAULT_URL;
    const vaultId = process.env.SKYFLOW_VAULT_ID;
    const tableName = 'employee_names';
    
    const insertUrl = `${vaultUrl}/v1/vaults/${vaultId}/${tableName}`;
    console.log(`   URL: ${insertUrl}`);
    
    const testData = {
      records: [
        {
          fields: {
            name: 'Test Employee ' + Date.now(),
            expense_id: 'test-' + Date.now(),
            created_at: new Date().toISOString(),
          },
        },
      ],
    };

    console.log('   Request body:', JSON.stringify(testData, null, 2));

    const response = await fetch(insertUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-SKYFLOW-AUTHORIZATION': accessToken,
      },
      body: JSON.stringify(testData),
    });

    const responseText = await response.text();
    console.log(`\n   Response status: ${response.status}`);
    console.log(`   Response body: ${responseText}`);

    if (!response.ok) {
      console.log('\n   ❌ Insert failed');
      console.log('\n💡 Possible issues:');
      
      if (response.status === 404) {
        console.log('   - Table "employee_names" does not exist');
        console.log('   - Check table name spelling (case-sensitive!)');
      } else if (response.status === 403) {
        console.log('   - Service account lacks INSERT permissions');
        console.log('   - Check that policy is created and active');
      } else if (response.status === 400) {
        console.log('   - Request format is incorrect');
        console.log('   - Column names might be wrong');
        console.log('   - Check that columns are: name, expense_id, created_at');
      }
      
      process.exit(1);
    }

    const responseData = JSON.parse(responseText);
    console.log('\n   ✅ Successfully inserted data!');
    console.log('   Response:', JSON.stringify(responseData, null, 2));

    console.log('\n✅ All tests passed!');
    console.log('\n🎉 Skyflow is working correctly!');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

testDirectInsert();
