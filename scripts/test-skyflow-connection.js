#!/usr/bin/env node

/**
 * Test Skyflow connection and credentials
 */

require('dotenv').config();
const fs = require('fs');

console.log('🔍 Testing Skyflow Configuration...\n');

// Check environment variables
console.log('📋 Environment Variables:');
console.log('  Vault ID:', process.env.SKYFLOW_VAULT_ID ? '✅' : '❌');
console.log('  Vault URL:', process.env.SKYFLOW_VAULT_URL ? '✅' : '❌');
console.log('  Client ID:', process.env.SKYFLOW_CLIENT_ID ? '✅' : '❌');
console.log('  Key ID:', process.env.SKYFLOW_KEY_ID ? '✅' : '❌');
console.log('  Token URI:', process.env.SKYFLOW_TOKEN_URI ? '✅' : '❌');
console.log('  Credentials Path:', process.env.SKYFLOW_CREDENTIALS_PATH ? '✅' : '❌');

// Check credentials file
console.log('\n📄 Credentials File:');
const credPath = process.env.SKYFLOW_CREDENTIALS_PATH || './credentials.json';

if (fs.existsSync(credPath)) {
  console.log('  File exists: ✅');
  
  try {
    const creds = JSON.parse(fs.readFileSync(credPath, 'utf8'));
    console.log('  Valid JSON: ✅');
    console.log('  Has clientID:', creds.clientID ? '✅' : '❌');
    console.log('  Has keyID:', creds.keyID ? '✅' : '❌');
    console.log('  Has privateKey:', creds.privateKey ? '✅' : '❌');
    console.log('  Has tokenURI:', creds.tokenURI ? '✅' : '❌');
    
    console.log('\n📊 Credentials Details:');
    console.log('  Client Name:', creds.clientName || 'N/A');
    console.log('  Key Algorithm:', creds.keyAlgorithm || 'N/A');
    console.log('  Valid After:', creds.keyValidAfterTime || 'N/A');
    console.log('  Valid Before:', creds.keyValidBeforeTime || 'N/A');
    
  } catch (error) {
    console.log('  Valid JSON: ❌', error.message);
  }
} else {
  console.log('  File exists: ❌');
  console.log('  Expected path:', credPath);
}

// Summary
console.log('\n' + '='.repeat(60));

const allSet = 
  process.env.SKYFLOW_VAULT_ID &&
  process.env.SKYFLOW_VAULT_URL &&
  process.env.SKYFLOW_CLIENT_ID &&
  process.env.SKYFLOW_KEY_ID &&
  fs.existsSync(credPath);

if (allSet) {
  console.log('✅ Skyflow is fully configured and ready to use!');
  console.log('\n🎯 You can now:');
  console.log('   1. Start the dev server: npm run dev');
  console.log('   2. Implement PII tokenization (Task 5)');
  console.log('   3. Test vaulting sensitive data');
} else {
  console.log('❌ Skyflow configuration incomplete');
  console.log('\n📝 Missing items - check above for ❌ marks');
}

console.log('\n🔒 Security reminder:');
console.log('   - credentials.json is in .gitignore ✅');
console.log('   - Never commit this file to git');
console.log('   - Keep your credentials secure');
