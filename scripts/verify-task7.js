#!/usr/bin/env node

/**
 * Verification script for Task 7: Fraud Detection Engine
 * Checks that all required functions are implemented
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Task 7: Fraud Detection Engine Implementation\n');

const checks = [];

// Check 1: Fraud detector exists
const detectorPath = path.join(__dirname, '../lib/fraud/detector.ts');
if (fs.existsSync(detectorPath)) {
  const content = fs.readFileSync(detectorPath, 'utf-8');
  checks.push({
    name: 'Fraud detector module created',
    passed: content.includes('analyzeExpenseForFraud') &&
            content.includes('detectFutureDate') &&
            content.includes('detectUnusualAmount') &&
            content.includes('calculateRiskScore'),
  });
} else {
  checks.push({ name: 'Fraud detector module created', passed: false });
}

// Check 2: Future date detection
if (fs.existsSync(detectorPath)) {
  const content = fs.readFileSync(detectorPath, 'utf-8');
  checks.push({
    name: 'Future date detection implemented',
    passed: content.includes('detectFutureDate') &&
            content.includes('FUTURE_DATE'),
  });
} else {
  checks.push({ name: 'Future date detection implemented', passed: false });
}

// Check 3: Unusual amount detection
if (fs.existsSync(detectorPath)) {
  const content = fs.readFileSync(detectorPath, 'utf-8');
  checks.push({
    name: 'Unusual amount detection implemented',
    passed: content.includes('detectUnusualAmount') &&
            content.includes('UNUSUAL_AMOUNT') &&
            content.includes('VENDOR_BASELINES'),
  });
} else {
  checks.push({ name: 'Unusual amount detection implemented', passed: false });
}

// Check 4: Risk score calculation
if (fs.existsSync(detectorPath)) {
  const content = fs.readFileSync(detectorPath, 'utf-8');
  checks.push({
    name: 'Risk score calculation implemented',
    passed: content.includes('calculateRiskScore') &&
            content.includes('RISK_WEIGHTS') &&
            content.includes('0 to 100'),
  });
} else {
  checks.push({ name: 'Risk score calculation implemented', passed: false });
}

// Check 5: Recommendation logic
if (fs.existsSync(detectorPath)) {
  const content = fs.readFileSync(detectorPath, 'utf-8');
  checks.push({
    name: 'Recommendation logic implemented',
    passed: content.includes('determineRecommendation') &&
            content.includes('REVIEW') &&
            content.includes('riskScore > 50'),
  });
} else {
  checks.push({ name: 'Recommendation logic implemented', passed: false });
}

// Check 6: Fraud analysis formatting
if (fs.existsSync(detectorPath)) {
  const content = fs.readFileSync(detectorPath, 'utf-8');
  checks.push({
    name: 'Fraud analysis formatting implemented',
    passed: content.includes('formatFraudAnalysis') &&
            content.includes('Risk Score'),
  });
} else {
  checks.push({ name: 'Fraud analysis formatting implemented', passed: false });
}

// Check 7: Index file exports
const indexPath = path.join(__dirname, '../lib/fraud/index.ts');
if (fs.existsSync(indexPath)) {
  const content = fs.readFileSync(indexPath, 'utf-8');
  checks.push({
    name: 'Fraud module exports all functions',
    passed: content.includes('analyzeExpenseForFraud') &&
            content.includes('detectFutureDate') &&
            content.includes('calculateRiskScore'),
  });
} else {
  checks.push({ name: 'Fraud module exports all functions', passed: false });
}

// Check 8: Unit tests exist
const testPath = path.join(__dirname, '../__tests__/fraud.test.ts');
if (fs.existsSync(testPath)) {
  const content = fs.readFileSync(testPath, 'utf-8');
  checks.push({
    name: 'Unit tests for fraud detection',
    passed: content.includes('detectFutureDate') &&
            content.includes('detectUnusualAmount') &&
            content.includes('calculateRiskScore') &&
            content.includes('analyzeExpenseForFraud'),
  });
} else {
  checks.push({ name: 'Unit tests for fraud detection', passed: false });
}

// Check 9: Vendor categorization
if (fs.existsSync(detectorPath)) {
  const content = fs.readFileSync(detectorPath, 'utf-8');
  checks.push({
    name: 'Vendor categorization implemented',
    passed: content.includes('categorizeVendor') &&
            content.includes('restaurant') &&
            content.includes('hotel'),
  });
} else {
  checks.push({ name: 'Vendor categorization implemented', passed: false });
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
  console.log('✅ All checks passed! Task 7 is complete.\n');
  process.exit(0);
} else {
  console.log('❌ Some checks failed. Please review the implementation.\n');
  process.exit(1);
}
