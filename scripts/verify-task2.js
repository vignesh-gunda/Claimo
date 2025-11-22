#!/usr/bin/env node

/**
 * Verification script for Task 2: Core Data Models and Types
 * 
 * This script verifies that all type definitions are properly created
 * and can be imported without errors.
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Task 2: Core Data Models and Types\n');

const checks = [];

// Check 1: types/index.ts file exists
try {
  const typesPath = path.join(__dirname, '..', 'types', 'index.ts');
  if (fs.existsSync(typesPath)) {
    checks.push({ name: 'types/index.ts file exists', status: '✅' });
  } else {
    checks.push({ name: 'types/index.ts file exists', status: '❌', error: 'File not found' });
  }
} catch (e) {
  checks.push({ name: 'types/index.ts file exists', status: '❌', error: e.message });
}

// Check 2: TypeScript compilation
try {
  const { execSync } = require('child_process');
  execSync('npx tsc --noEmit', { stdio: 'pipe' });
  checks.push({ name: 'TypeScript compilation', status: '✅' });
} catch (e) {
  checks.push({ name: 'TypeScript compilation', status: '❌', error: 'Compilation errors found' });
}

// Check 3: Required exports
try {
  const typesContent = fs.readFileSync(path.join(__dirname, '..', 'types', 'index.ts'), 'utf8');
  
  const requiredExports = [
    'ExpenseCategory',
    'DecisionType',
    'SponsorService',
    'ErrorCode',
    'ReceiptItem',
    'ExtractedReceiptData',
    'ExpensePolicy',
    'PolicyValidationResult',
    'FraudAnalysisResult',
    'AgentReasoning',
    'ExpenseDecision',
    'AgentTool',
    'UploadReceiptRequest',
    'ProcessExpenseRequest',
    'RedisReceiptData',
    'RedisExpenseMetadata',
    'ErrorResponse',
  ];
  
  const missingExports = requiredExports.filter(exp => !typesContent.includes(`export ${exp === 'ErrorCode' ? 'enum' : 'type'} ${exp}`) && !typesContent.includes(`export interface ${exp}`));
  
  if (missingExports.length === 0) {
    checks.push({ name: 'All required exports present', status: '✅', count: requiredExports.length });
  } else {
    checks.push({ name: 'All required exports present', status: '❌', error: `Missing: ${missingExports.join(', ')}` });
  }
} catch (e) {
  checks.push({ name: 'All required exports present', status: '❌', error: e.message });
}

// Check 4: Test file exists
try {
  const testPath = path.join(__dirname, '..', '__tests__', 'types.test.ts');
  if (fs.existsSync(testPath)) {
    checks.push({ name: 'Test file exists', status: '✅' });
  } else {
    checks.push({ name: 'Test file exists', status: '❌', error: 'Test file not found' });
  }
} catch (e) {
  checks.push({ name: 'Test file exists', status: '❌', error: e.message });
}

// Check 5: Tests pass
try {
  const { execSync } = require('child_process');
  execSync('npm test -- __tests__/types.test.ts', { stdio: 'pipe' });
  checks.push({ name: 'All tests pass', status: '✅' });
} catch (e) {
  checks.push({ name: 'All tests pass', status: '❌', error: 'Some tests failed' });
}

// Print results
console.log('📋 Verification Results:\n');
checks.forEach(check => {
  if (check.status === '✅') {
    const extra = check.count ? ` (${check.count} exports)` : '';
    console.log(`${check.status} ${check.name}${extra}`);
  } else {
    console.log(`${check.status} ${check.name}`);
    if (check.error) {
      console.log(`   Error: ${check.error}`);
    }
  }
});

const allPassed = checks.every(check => check.status === '✅');

console.log('\n' + '='.repeat(60));

if (allPassed) {
  console.log('✅ Task 2 is successfully completed!');
  console.log('\n📊 Summary:');
  console.log('   - All type definitions created');
  console.log('   - TypeScript compilation successful');
  console.log('   - All required exports present');
  console.log('   - Test suite created and passing');
  console.log('\n🎯 Requirements validated:');
  console.log('   - 1.4: Receipt data structure');
  console.log('   - 1.5: Confidence scores');
  console.log('   - 2.1: Expense categorization');
  console.log('   - 4.3: Risk score (0-100)');
  console.log('   - 6.1: Decision types');
  console.log('   - 6.2: Agent reasoning');
  console.log('\n🚀 Ready to proceed to Task 3!');
  process.exit(0);
} else {
  console.log('❌ Task 2 verification failed');
  console.log('\n📝 Please fix the issues above');
  process.exit(1);
}
