#!/usr/bin/env node

/**
 * Test script to verify environment variables are set correctly
 */

require('dotenv').config();

console.log('🔍 Checking Environment Variables...\n');

const checks = [
  {
    name: 'Anthropic API Key',
    key: 'ANTHROPIC_API_KEY',
    required: true,
    validate: (val) => val && val.startsWith('sk-ant-'),
    hint: 'Should start with sk-ant-'
  },
  {
    name: 'Redis URL',
    key: 'REDIS_URL',
    required: true,
    validate: (val) => val && (val.startsWith('redis://') || val.startsWith('rediss://')),
    hint: 'Should start with redis:// or rediss://'
  },
  {
    name: 'Sanity Project ID',
    key: 'SANITY_PROJECT_ID',
    required: false,
    validate: (val) => val && val.length > 5,
    hint: 'Get from sanity.io dashboard'
  },
  {
    name: 'Sanity Dataset',
    key: 'SANITY_DATASET',
    required: false,
    validate: (val) => val && val.length > 0,
    hint: 'Usually "production"'
  },
  {
    name: 'Skyflow Vault ID',
    key: 'SKYFLOW_VAULT_ID',
    required: false,
    validate: (val) => val && val.length > 5,
    hint: 'Get from skyflow.com dashboard'
  },
  {
    name: 'Skyflow Vault URL',
    key: 'SKYFLOW_VAULT_URL',
    required: false,
    validate: (val) => val && val.startsWith('https://'),
    hint: 'Should start with https://'
  },
  {
    name: 'Skyflow API Key',
    key: 'SKYFLOW_API_KEY',
    required: false,
    validate: (val) => val && val.length > 5,
    hint: 'Get from skyflow.com dashboard'
  }
];

let allRequired = true;
let allOptional = true;

checks.forEach(check => {
  const value = process.env[check.key];
  const isSet = value && value !== `your-${check.key.toLowerCase().replace(/_/g, '-')}`;
  const isValid = isSet && check.validate(value);
  
  let status = '❌';
  let message = 'Not set';
  
  if (isSet && isValid) {
    status = '✅';
    message = 'Valid';
  } else if (isSet && !isValid) {
    status = '⚠️';
    message = `Invalid - ${check.hint}`;
  } else if (!isSet && !check.required) {
    status = '⏸️';
    message = 'Optional (not set)';
  } else {
    message = `Missing - ${check.hint}`;
  }
  
  const label = check.required ? '[REQUIRED]' : '[OPTIONAL]';
  console.log(`${status} ${check.name.padEnd(25)} ${label.padEnd(12)} ${message}`);
  
  if (check.required && !isValid) {
    allRequired = false;
  }
  if (!check.required && !isValid) {
    allOptional = false;
  }
});

console.log('\n' + '='.repeat(80));

if (allRequired) {
  console.log('✅ All required environment variables are set!');
  console.log('\n🚀 You can start development:');
  console.log('   npm run dev');
  
  if (!allOptional) {
    console.log('\n💡 Optional services not configured:');
    console.log('   - You can add Sanity and Skyflow later');
    console.log('   - The app will work with mock data for now');
  }
} else {
  console.log('❌ Some required environment variables are missing!');
  console.log('\n📝 Next steps:');
  console.log('   1. Open .env file');
  console.log('   2. Fill in the required values');
  console.log('   3. See ENV-SETUP-INSTRUCTIONS.md for detailed help');
  console.log('   4. Run this script again: node test-env.js');
}

console.log('\n📚 For detailed setup instructions, see: ENV-SETUP-INSTRUCTIONS.md');
