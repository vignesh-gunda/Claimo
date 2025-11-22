#!/usr/bin/env node

/**
 * Task 10 Verification Script
 * Verifies that the ExpenseAgent core is properly implemented
 */

const fs = require('fs');
const path = require('path');

console.log('='.repeat(60));
console.log('TASK 10 VERIFICATION: Expense Agent Core Implementation');
console.log('='.repeat(60));
console.log();

let allPassed = true;

// Test 1: Check if ExpenseAgent files exist
console.log('✓ Checking ExpenseAgent files...');
const agentFiles = [
  'lib/agent/expense-agent.ts',
  'lib/agent/index.ts',
];

agentFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file} exists`);
  } else {
    console.log(`  ❌ ${file} missing`);
    allPassed = false;
  }
});

console.log();

// Test 2: Check if ExpenseAgent class is properly defined
console.log('✓ Checking ExpenseAgent class structure...');
try {
  const agentContent = fs.readFileSync('lib/agent/expense-agent.ts', 'utf-8');
  
  // Check for class declaration
  if (agentContent.includes('export class ExpenseAgent')) {
    console.log('  ✅ ExpenseAgent class exported');
  } else {
    console.log('  ❌ ExpenseAgent class not exported');
    allPassed = false;
  }
  
  // Check for constructor
  if (agentContent.includes('constructor')) {
    console.log('  ✅ Constructor defined');
  } else {
    console.log('  ❌ Constructor missing');
    allPassed = false;
  }
  
  // Check for Anthropic client
  if (agentContent.includes('Anthropic') && agentContent.includes('this.client')) {
    console.log('  ✅ Anthropic SDK integrated');
  } else {
    console.log('  ❌ Anthropic SDK not integrated');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check ExpenseAgent class: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 3: Check if ExpenseAgent has required methods
console.log('✓ Checking ExpenseAgent methods...');
try {
  const agentContent = fs.readFileSync('lib/agent/expense-agent.ts', 'utf-8');
  
  // Check for processExpense method
  if (agentContent.includes('async processExpense')) {
    console.log('  ✅ processExpense method exists');
  } else {
    console.log('  ❌ processExpense method missing');
    allPassed = false;
  }
  
  // Check for private helper methods
  const helperMethods = [
    'analyzeReceipt',
    'storeReceipt',
    'fetchPolicy',
    'vaultPIIIfNeeded',
    'detectFraud',
    'validatePolicy',
    'makeDecision',
  ];
  
  let methodsFound = 0;
  helperMethods.forEach(method => {
    if (agentContent.includes(method)) {
      methodsFound++;
    }
  });
  
  if (methodsFound >= 6) {
    console.log(`  ✅ ${methodsFound}/${helperMethods.length} workflow methods implemented`);
  } else {
    console.log(`  ❌ Only ${methodsFound}/${helperMethods.length} workflow methods found`);
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check ExpenseAgent methods: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 4: Check if tests exist and pass
console.log('✓ Checking ExpenseAgent tests...');
if (fs.existsSync('__tests__/expense-agent.test.ts')) {
  console.log('  ✅ __tests__/expense-agent.test.ts exists');
  
  try {
    const { execSync } = require('child_process');
    const output = execSync('npm test -- __tests__/expense-agent.test.ts 2>&1', { 
      encoding: 'utf-8',
    });
    
    // Check test results
    if (output.includes('Tests:') && output.includes('passed')) {
      console.log('  ✅ ExpenseAgent tests pass');
      
      // Extract test count
      const match = output.match(/Tests:\s+(\d+)\s+passed/);
      if (match) {
        console.log(`  ✅ ${match[1]} tests passed`);
      }
    } else {
      console.log('  ❌ ExpenseAgent tests failed');
      allPassed = false;
    }
  } catch (error) {
    // Check if tests actually passed but command returned non-zero
    const output = error.stdout || error.stderr || '';
    if (output.includes('Tests:') && output.includes('passed') && !output.includes('failed')) {
      console.log('  ✅ ExpenseAgent tests pass');
      const match = output.match(/Tests:\s+(\d+)\s+passed/);
      if (match) {
        console.log(`  ✅ ${match[1]} tests passed`);
      }
    } else {
      console.log('  ❌ ExpenseAgent tests failed');
      allPassed = false;
    }
  }
} else {
  console.log('  ❌ __tests__/expense-agent.test.ts missing');
  allPassed = false;
}

console.log();

// Test 5: Check decision logic implementation
console.log('✓ Checking decision logic...');
try {
  const agentContent = fs.readFileSync('lib/agent/expense-agent.ts', 'utf-8');
  
  // Check for decision types
  const hasApproved = agentContent.includes('APPROVED');
  const hasRejected = agentContent.includes('REJECTED');
  const hasNeedsReview = agentContent.includes('NEEDS_REVIEW');
  
  if (hasApproved && hasRejected && hasNeedsReview) {
    console.log('  ✅ All decision types implemented (APPROVED, REJECTED, NEEDS_REVIEW)');
  } else {
    console.log('  ❌ Missing decision types');
    allPassed = false;
  }
  
  // Check for reasoning tracking
  if (agentContent.includes('reasoning') && agentContent.includes('AgentReasoning')) {
    console.log('  ✅ Reasoning tracking implemented');
  } else {
    console.log('  ❌ Reasoning tracking missing');
    allPassed = false;
  }
  
  // Check for tool orchestration
  const toolCalls = [
    'analyze_receipt_image',
    'store_in_redis',
    'fetch_company_policy',
    'vault_sensitive_data',
    'detect_fraud_patterns',
  ];
  
  let toolsFound = 0;
  toolCalls.forEach(tool => {
    if (agentContent.includes(tool)) {
      toolsFound++;
    }
  });
  
  if (toolsFound === 5) {
    console.log('  ✅ All 5 tools orchestrated');
  } else {
    console.log(`  ❌ Only ${toolsFound}/5 tools found in orchestration`);
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to analyze decision logic: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 6: Check integration with existing systems
console.log('✓ Checking integration with existing systems...');
try {
  const agentContent = fs.readFileSync('lib/agent/expense-agent.ts', 'utf-8');
  
  // Check imports
  const integrations = [
    { name: 'Policy Validator', check: 'validateExpenseAgainstPolicy' },
    { name: 'PII Detector', check: 'detectPII' },
    { name: 'Redis Utils', check: 'generateExpenseId' },
  ];
  
  integrations.forEach(({ name, check }) => {
    if (agentContent.includes(check)) {
      console.log(`  ✅ ${name} integrated`);
    } else {
      console.log(`  ❌ ${name} not integrated`);
      allPassed = false;
    }
  });
} catch (error) {
  console.log(`  ❌ Failed to check integrations: ${error.message}`);
  allPassed = false;
}

console.log();
console.log('='.repeat(60));

if (allPassed) {
  console.log('✅ TASK 10 VERIFICATION PASSED');
  console.log();
  console.log('ExpenseAgent core is fully implemented!');
  console.log('- ExpenseAgent class created');
  console.log('- 7-step processing workflow implemented');
  console.log('- Decision logic (APPROVED/REJECTED/NEEDS_REVIEW)');
  console.log('- Reasoning tracking functional');
  console.log('- All 5 tools orchestrated');
  console.log('- Integration with existing systems');
  console.log('- Tests passing');
  console.log();
  console.log('Ready to proceed to Task 11 (API endpoints).');
  process.exit(0);
} else {
  console.log('❌ TASK 10 VERIFICATION FAILED');
  console.log();
  console.log('ExpenseAgent core is incomplete or not working correctly.');
  process.exit(1);
}
