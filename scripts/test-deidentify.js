#!/usr/bin/env node

/**
 * Test Skyflow DeIdentification
 * Verifies that Detect is working correctly
 */

const { Skyflow, Env, LogLevel, DeidentifyTextRequest, DeidentifyTextOptions } = require('skyflow-node');
const path = require('path');
require('dotenv').config();

const VAULT_ID = process.env.SKYFLOW_VAULT_ID;
const VAULT_URL = process.env.SKYFLOW_VAULT_URL;
const CREDENTIALS_PATH = process.env.SKYFLOW_CREDENTIALS_PATH || './credentials.json';

function extractClusterIdFromUrl(vaultUrl) {
  const url = new URL(vaultUrl);
  return url.hostname.split('.')[0];
}

function initializeSkyflowClient() {
  const credentialsPath = path.resolve(process.cwd(), CREDENTIALS_PATH);

  const vaultConfig = {
    vaultId: VAULT_ID,
    clusterId: extractClusterIdFromUrl(VAULT_URL),
    env: Env.PROD,
    credentials: { path: credentialsPath },
  };

  const skyflowConfig = {
    vaultConfigs: [vaultConfig],
    logLevel: LogLevel.INFO,
  };

  return new Skyflow(skyflowConfig);
}

async function testDeidentification() {
  console.log('🧪 Testing Skyflow DeIdentification\n');

  try {
    const skyflowClient = initializeSkyflowClient();
    console.log('✅ Skyflow client initialized\n');

    // Test text with various PII
    const testCases = [
      {
        name: 'Employee Name',
        text: 'Server: John Doe helped with the order',
      },
      {
        name: 'Client Name',
        text: 'Client: ABC Corporation placed an order',
      },
      {
        name: 'Credit Card',
        text: 'Payment made with card ending in 1234',
      },
      {
        name: 'Multiple PII',
        text: 'Server: Jane Smith served Client: XYZ Corp. Card: 4111-1111-1111-1111',
      },
      {
        name: 'Email and Phone',
        text: 'Contact: john.doe@example.com or call 555-123-4567',
      },
    ];

    console.log('Running test cases...\n');

    for (const testCase of testCases) {
      console.log(`📝 Test: ${testCase.name}`);
      console.log(`   Original: "${testCase.text}"`);

      try {
        // Create deidentify request
        const request = new DeidentifyTextRequest(testCase.text);
        const options = new DeidentifyTextOptions();

        // Perform deidentification
        const response = await skyflowClient
          .vault(VAULT_ID)
          .deidentifyText(request, options);

        console.log(`   Tokenized: "${response.deidentifiedText}"`);
        
        if (response.tokens && Object.keys(response.tokens).length > 0) {
          console.log(`   Tokens found: ${Object.keys(response.tokens).length}`);
          console.log(`   ✅ PII detected and tokenized`);
        } else {
          console.log(`   ⚠️  No PII detected`);
        }
      } catch (error) {
        console.log(`   ❌ Error: ${error.message}`);
      }

      console.log('');
    }

    console.log('✨ DeIdentification test complete!\n');
    console.log('Next steps:');
    console.log('1. If tests passed, DeIdentification is working correctly');
    console.log('2. Update your application to use deidentifyReceiptData()');
    console.log('3. No need to create vault tables manually\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Verify Skyflow Detect is enabled in your account');
    console.error('2. Check service account has Detect permissions');
    console.error('3. Ensure credentials.json is valid\n');
    process.exit(1);
  }
}

testDeidentification().catch(console.error);
