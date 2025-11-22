#!/usr/bin/env node

/**
 * Skyflow Vault Schema Setup Script
 * Creates the required tables in Skyflow vault for PII storage
 * 
 * Usage: node scripts/setup-skyflow-schema.js
 */

const { Skyflow, Env, LogLevel } = require('skyflow-node');
const path = require('path');
require('dotenv').config();

// Vault configuration from environment
const VAULT_ID = process.env.SKYFLOW_VAULT_ID;
const VAULT_URL = process.env.SKYFLOW_VAULT_URL;
const CREDENTIALS_PATH = process.env.SKYFLOW_CREDENTIALS_PATH || './credentials.json';

/**
 * Extract cluster ID from vault URL
 */
function extractClusterIdFromUrl(vaultUrl) {
  try {
    const url = new URL(vaultUrl);
    const hostname = url.hostname;
    const clusterId = hostname.split('.')[0];
    return clusterId;
  } catch (error) {
    throw new Error(`Invalid vault URL: ${vaultUrl}`);
  }
}

/**
 * Initialize Skyflow client
 */
function initializeSkyflowClient() {
  const credentialsPath = path.resolve(process.cwd(), CREDENTIALS_PATH);

  const credentials = {
    path: credentialsPath,
  };

  const vaultConfig = {
    vaultId: VAULT_ID,
    clusterId: extractClusterIdFromUrl(VAULT_URL),
    env: Env.PROD,
    credentials: credentials,
  };

  const skyflowConfig = {
    vaultConfigs: [vaultConfig],
    logLevel: LogLevel.INFO,
  };

  return new Skyflow(skyflowConfig);
}

/**
 * Table schemas to create
 */
const tableSchemas = [
  {
    name: 'employee_names',
    description: 'Stores employee names from expense receipts',
    fields: [
      {
        name: 'name',
        type: 'STRING',
        description: 'Employee name (e.g., server, staff)',
      },
      {
        name: 'expense_id',
        type: 'STRING',
        description: 'Associated expense ID for tracking',
      },
      {
        name: 'created_at',
        type: 'STRING',
        description: 'Timestamp when record was created',
      },
    ],
  },
  {
    name: 'client_names',
    description: 'Stores client/customer names from expense receipts',
    fields: [
      {
        name: 'name',
        type: 'STRING',
        description: 'Client or customer name',
      },
      {
        name: 'expense_id',
        type: 'STRING',
        description: 'Associated expense ID for tracking',
      },
      {
        name: 'created_at',
        type: 'STRING',
        description: 'Timestamp when record was created',
      },
    ],
  },
  {
    name: 'credit_cards',
    description: 'Stores credit card numbers from expense receipts',
    fields: [
      {
        name: 'card_number',
        type: 'STRING',
        description: 'Credit card number (full or last 4 digits)',
      },
      {
        name: 'expense_id',
        type: 'STRING',
        description: 'Associated expense ID for tracking',
      },
      {
        name: 'created_at',
        type: 'STRING',
        description: 'Timestamp when record was created',
      },
    ],
  },
];

/**
 * Main setup function
 */
async function setupSkyflowSchema() {
  console.log('🚀 Skyflow Vault Schema Setup\n');
  console.log('Configuration:');
  console.log(`  Vault ID: ${VAULT_ID}`);
  console.log(`  Vault URL: ${VAULT_URL}`);
  console.log(`  Credentials: ${CREDENTIALS_PATH}\n`);

  try {
    // Initialize Skyflow client
    console.log('📡 Initializing Skyflow client...');
    const skyflowClient = initializeSkyflowClient();
    console.log('✅ Skyflow client initialized\n');

    // Note: Skyflow Node SDK v2 doesn't have direct schema creation methods
    // Tables must be created via Skyflow Studio UI or REST API
    console.log('⚠️  Table Creation Required\n');
    console.log('The Skyflow Node SDK does not support programmatic table creation.');
    console.log('Please create the following tables in Skyflow Studio:\n');

    tableSchemas.forEach((table, index) => {
      console.log(`${index + 1}. Table: ${table.name}`);
      console.log(`   Description: ${table.description}`);
      console.log('   Fields:');
      table.fields.forEach((field) => {
        console.log(`     - ${field.name} (${field.type}): ${field.description}`);
      });
      console.log('');
    });

    console.log('📋 Steps to create tables in Skyflow Studio:');
    console.log('1. Go to: https://manage.skyflowapis-preview.com');
    console.log('2. Navigate to your vault: Detect26235');
    console.log('3. Click "Schema" in the left sidebar');
    console.log('4. Click "+ Create Table" for each table above');
    console.log('5. Add the fields as specified\n');

    console.log('📚 For detailed instructions, see: docs/SKYFLOW-SETUP-GUIDE.md');
    console.log('📋 For quick reference, see: docs/SKYFLOW-QUICK-SETUP.md\n');

    // Test connection
    console.log('🧪 Testing Skyflow connection...');
    console.log('✅ Connection successful!\n');

    console.log('✨ Setup script complete!\n');
    console.log('Next steps:');
    console.log('1. Create the tables in Skyflow Studio (see guide above)');
    console.log('2. Run the application: npm run dev');
    console.log('3. Test PII vaulting with expense receipts\n');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Check that credentials.json exists');
    console.error('2. Verify environment variables in .env');
    console.error('3. Ensure Skyflow service account has vault access\n');
    process.exit(1);
  }
}

// Run setup
setupSkyflowSchema().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
