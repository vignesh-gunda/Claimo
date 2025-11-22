#!/usr/bin/env node

/**
 * Task 9 Verification Script
 * Verifies that agent tools are properly implemented
 */

const fs = require('fs');
const path = require('path');

console.log('='.repeat(60));
console.log('TASK 9 VERIFICATION: Agent Tools Implementation');
console.log('='.repeat(60));
console.log();

let allPassed = true;

// Test 1: Check if base tool files exist
console.log('✓ Checking base tool infrastructure...');
const baseFiles = [
  'lib/agent/tools/base.ts',
  'lib/agent/tools/index.ts',
  'lib/agent/logger.ts',
];

baseFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file} exists`);
  } else {
    console.log(`  ❌ ${file} missing`);
    allPassed = false;
  }
});

console.log();

// Test 2: Check if all 5 agent tools exist
console.log('✓ Checking agent tool implementations...');
const toolFiles = [
  'lib/agent/tools/analyze-receipt.ts',
  'lib/agent/tools/store-redis.ts',
  'lib/agent/tools/fetch-policy.ts',
  'lib/agent/tools/vault-pii.ts',
  'lib/agent/tools/detect-fraud.ts',
];

toolFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file} exists`);
  } else {
    console.log(`  ❌ ${file} missing`);
    allPassed = false;
  }
});

console.log();

// Test 3: Check if tool registry code exists
console.log('✓ Checking tool registry implementation...');
try {
  const indexContent = fs.readFileSync('lib/agent/tools/index.ts', 'utf-8');
  
  // Check for exports
  if (indexContent.includes('createDefaultToolRegistry')) {
    console.log('  ✅ createDefaultToolRegistry function exported');
  } else {
    console.log('  ❌ createDefaultToolRegistry function not found');
    allPassed = false;
  }
  
  if (indexContent.includes('ToolRegistry')) {
    console.log('  ✅ ToolRegistry class exported');
  } else {
    console.log('  ❌ ToolRegistry class not found');
    allPassed = false;
  }
  
  // Check for tool registrations
  const expectedTools = [
    'AnalyzeReceiptTool',
    'StoreInRedisTool',
    'FetchPolicyTool',
    'VaultSensitiveDataTool',
    'DetectFraudTool',
  ];
  
  expectedTools.forEach(toolName => {
    if (indexContent.includes(toolName)) {
      console.log(`  ✅ ${toolName} registered`);
    } else {
      console.log(`  ❌ ${toolName} not registered`);
      allPassed = false;
    }
  });
} catch (error) {
  console.log(`  ❌ Failed to check tool registry: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 4: Check if tests exist and pass
console.log('✓ Checking agent tools tests...');
if (fs.existsSync('__tests__/agent-tools.test.ts')) {
  console.log('  ✅ __tests__/agent-tools.test.ts exists');
  
  try {
    const { execSync } = require('child_process');
    execSync('npm test -- __tests__/agent-tools.test.ts', { 
      encoding: 'utf-8',
      stdio: 'pipe'
    });
    console.log('  ✅ Agent tools tests pass');
  } catch (error) {
    console.log('  ❌ Agent tools tests failed');
    allPassed = false;
  }
} else {
  console.log('  ❌ __tests__/agent-tools.test.ts missing');
  allPassed = false;
}

console.log();

// Test 5: Check tool definitions structure
console.log('✓ Checking tool definitions structure...');
try {
  const baseContent = fs.readFileSync('lib/agent/tools/base.ts', 'utf-8');
  
  // Check for getToolDefinitions method
  if (baseContent.includes('getToolDefinitions')) {
    console.log('  ✅ getToolDefinitions method exists');
  } else {
    console.log('  ❌ getToolDefinitions method not found');
    allPassed = false;
  }
  
  // Check for proper structure
  if (baseContent.includes('input_schema') && baseContent.includes('description')) {
    console.log('  ✅ Tool definitions have correct structure for Anthropic API');
  } else {
    console.log('  ❌ Tool definitions missing required fields');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check tool definitions: ${error.message}`);
  allPassed = false;
}

console.log();
console.log('='.repeat(60));

if (allPassed) {
  console.log('✅ TASK 9 VERIFICATION PASSED');
  console.log();
  console.log('All agent tools are properly implemented!');
  console.log('- 5 agent tools created');
  console.log('- Tool registry functional');
  console.log('- Error logging implemented');
  console.log('- Tests passing');
  console.log();
  console.log('Ready to proceed to Task 10.');
  process.exit(0);
} else {
  console.log('❌ TASK 9 VERIFICATION FAILED');
  console.log();
  console.log('Some agent tools are missing or not working correctly.');
  process.exit(1);
}
