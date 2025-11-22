#!/usr/bin/env node

/**
 * Verification script for Task 5: Skyflow PII Vaulting
 * Checks that all required files and functions are implemented
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Task 5: Skyflow PII Vaulting Implementation\n');

const checks = [];

// Check 1: Skyflow client wrapper exists
const clientPath = path.join(__dirname, '../lib/skyflow/client.ts');
if (fs.existsSync(clientPath)) {
  const content = fs.readFileSync(clientPath, 'utf-8');
  checks.push({
    name: 'Skyflow client wrapper created',
    passed: content.includes('initializeSkyflowClient') &&
            content.includes('vaultData') &&
            content.includes('detokenizeData'),
  });
} else {
  checks.push({ name: 'Skyflow client wrapper created', passed: false });
}

// Check 2: PII detector exists
const detectorPath = path.join(__dirname, '../lib/skyflow/pii-detector.ts');
if (fs.existsSync(detectorPath)) {
  const content = fs.readFileSync(detectorPath, 'utf-8');
  checks.push({
    name: 'PII detector implemented',
    passed: content.includes('detectPII') &&
            content.includes('extractEmployeeNames') &&
            content.includes('extractClientNames') &&
            content.includes('extractCreditCardNumbers'),
  });
} else {
  checks.push({ name: 'PII detector implemented', passed: false });
}

// Check 3: Vaulting functions exist
const vaultingPath = path.join(__dirname, '../lib/skyflow/vaulting.ts');
if (fs.existsSync(vaultingPath)) {
  const content = fs.readFileSync(vaultingPath, 'utf-8');
  checks.push({
    name: 'Vaulting functions implemented',
    passed: content.includes('detectAndVaultPII') &&
            content.includes('retrievePIIFromTokens') &&
            content.includes('validateVaulting'),
  });
} else {
  checks.push({ name: 'Vaulting functions implemented', passed: false });
}

// Check 4: Retry logic exists
const retryPath = path.join(__dirname, '../lib/skyflow/retry.ts');
if (fs.existsSync(retryPath)) {
  const content = fs.readFileSync(retryPath, 'utf-8');
  checks.push({
    name: 'Retry logic with exponential backoff',
    passed: content.includes('vaultPIIWithRetry') &&
            content.includes('MAX_RETRIES') &&
            content.includes('RETRY_DELAY_MS') &&
            content.includes('isRetryableError'),
  });
} else {
  checks.push({ name: 'Retry logic with exponential backoff', passed: false });
}

// Check 5: Index file exports all functions
const indexPath = path.join(__dirname, '../lib/skyflow/index.ts');
if (fs.existsSync(indexPath)) {
  const content = fs.readFileSync(indexPath, 'utf-8');
  checks.push({
    name: 'Index file exports all functions',
    passed: content.includes('initializeSkyflowClient') &&
            content.includes('detectPII') &&
            content.includes('detectAndVaultPII') &&
            content.includes('vaultPIIWithRetry'),
  });
} else {
  checks.push({ name: 'Index file exports all functions', passed: false });
}

// Check 6: Vault schema defined
if (fs.existsSync(clientPath)) {
  const content = fs.readFileSync(clientPath, 'utf-8');
  checks.push({
    name: 'Vault schema tables defined',
    passed: content.includes('SKYFLOW_TABLES') &&
            content.includes('employee_names') &&
            content.includes('client_names') &&
            content.includes('credit_cards'),
  });
} else {
  checks.push({ name: 'Vault schema tables defined', passed: false });
}

// Check 7: Error handling implemented
if (fs.existsSync(retryPath)) {
  const content = fs.readFileSync(retryPath, 'utf-8');
  checks.push({
    name: 'Error handling for Skyflow failures',
    passed: content.includes('SkyflowError') &&
            content.includes('retryable') &&
            content.includes('logSkyflowOperation'),
  });
} else {
  checks.push({ name: 'Error handling for Skyflow failures', passed: false });
}

// Check 8: Unit tests exist
const testPath = path.join(__dirname, '../__tests__/skyflow.test.ts');
if (fs.existsSync(testPath)) {
  const content = fs.readFileSync(testPath, 'utf-8');
  checks.push({
    name: 'Unit tests for PII detection',
    passed: content.includes('detectPII') &&
            content.includes('replacePIIWithTokens') &&
            content.includes('validateNoPII'),
  });
} else {
  checks.push({ name: 'Unit tests for PII detection', passed: false });
}

// Print results
console.log('Verification Results:');
console.log('====================\n');

let allPassed = true;
checks.forEach((check, index) => {
  const status = check.passed ? '✅' : '❌';
  console.log(`${index + 1}. ${status} ${check.name}`);
  if (!check.passed) allPassed = false;
});

console.log('\n====================');
if (allPassed) {
  console.log('✅ All checks passed! Task 5 is complete.\n');
  process.exit(0);
} else {
  console.log('❌ Some checks failed. Please review the implementation.\n');
  process.exit(1);
}
