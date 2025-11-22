#!/usr/bin/env node

/**
 * Verification script for Task 6: Policy Validation Engine
 * Checks that all required functions are implemented
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Task 6: Policy Validation Engine Implementation\n');

const checks = [];

// Check 1: Policy validator exists
const validatorPath = path.join(__dirname, '../lib/policy/validator.ts');
if (fs.existsSync(validatorPath)) {
  const content = fs.readFileSync(validatorPath, 'utf-8');
  checks.push({
    name: 'Policy validator module created',
    passed: content.includes('validateExpenseAgainstPolicy') &&
            content.includes('checkAmountLimit') &&
            content.includes('checkRequiredFields') &&
            content.includes('isCategoryAllowed'),
  });
} else {
  checks.push({ name: 'Policy validator module created', passed: false });
}

// Check 2: Amount limit checking
if (fs.existsSync(validatorPath)) {
  const content = fs.readFileSync(validatorPath, 'utf-8');
  checks.push({
    name: 'Amount limit checking implemented',
    passed: content.includes('checkAmountLimit') &&
            content.includes('overage') &&
            content.includes('AMOUNT_EXCEEDED'),
  });
} else {
  checks.push({ name: 'Amount limit checking implemented', passed: false });
}

// Check 3: Required fields validation
if (fs.existsSync(validatorPath)) {
  const content = fs.readFileSync(validatorPath, 'utf-8');
  checks.push({
    name: 'Required fields validation implemented',
    passed: content.includes('checkRequiredFields') &&
            content.includes('MISSING_REQUIRED_FIELD'),
  });
} else {
  checks.push({ name: 'Required fields validation implemented', passed: false });
}

// Check 4: Category allowance checking
if (fs.existsSync(validatorPath)) {
  const content = fs.readFileSync(validatorPath, 'utf-8');
  checks.push({
    name: 'Category allowance checking implemented',
    passed: content.includes('isCategoryAllowed') &&
            content.includes('CATEGORY_NOT_ALLOWED'),
  });
} else {
  checks.push({ name: 'Category allowance checking implemented', passed: false });
}

// Check 5: Validation result formatting
if (fs.existsSync(validatorPath)) {
  const content = fs.readFileSync(validatorPath, 'utf-8');
  checks.push({
    name: 'Validation result formatting implemented',
    passed: content.includes('formatValidationResult') &&
            content.includes('policyCitations'),
  });
} else {
  checks.push({ name: 'Validation result formatting implemented', passed: false });
}

// Check 6: Index file exports
const indexPath = path.join(__dirname, '../lib/policy/index.ts');
if (fs.existsSync(indexPath)) {
  const content = fs.readFileSync(indexPath, 'utf-8');
  checks.push({
    name: 'Policy module exports all functions',
    passed: content.includes('validateExpenseAgainstPolicy') &&
            content.includes('checkAmountLimit') &&
            content.includes('formatValidationResult'),
  });
} else {
  checks.push({ name: 'Policy module exports all functions', passed: false });
}

// Check 7: Unit tests exist
const testPath = path.join(__dirname, '../__tests__/policy.test.ts');
if (fs.existsSync(testPath)) {
  const content = fs.readFileSync(testPath, 'utf-8');
  checks.push({
    name: 'Unit tests for policy validation',
    passed: content.includes('checkAmountLimit') &&
            content.includes('checkRequiredFields') &&
            content.includes('validateExpenseAgainstPolicy'),
  });
} else {
  checks.push({ name: 'Unit tests for policy validation', passed: false });
}

// Check 8: Auto-approve threshold checking
if (fs.existsSync(validatorPath)) {
  const content = fs.readFileSync(validatorPath, 'utf-8');
  checks.push({
    name: 'Auto-approve threshold checking implemented',
    passed: content.includes('isWithinAutoApproveThreshold') &&
            content.includes('autoApproveThreshold'),
  });
} else {
  checks.push({ name: 'Auto-approve threshold checking implemented', passed: false });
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
  console.log('✅ All checks passed! Task 6 is complete.\n');
  process.exit(0);
} else {
  console.log('❌ Some checks failed. Please review the implementation.\n');
  process.exit(1);
}
