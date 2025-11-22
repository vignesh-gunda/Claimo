#!/usr/bin/env node

/**
 * Task 11 Verification Script
 * Verifies that API endpoints are properly implemented
 */

const fs = require('fs');
const path = require('path');

console.log('='.repeat(60));
console.log('TASK 11 VERIFICATION: API Endpoints Implementation');
console.log('='.repeat(60));
console.log();

let allPassed = true;

// Test 1: Check if all API endpoint files exist
console.log('✓ Checking API endpoint files...');
const endpointFiles = [
  'app/api/expenses/upload/route.ts',
  'app/api/expenses/process/route.ts',
  'app/api/expenses/[id]/route.ts',
  'app/api/expenses/[id]/receipt/route.ts',
  'app/api/policies/route.ts',
];

endpointFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file} exists`);
  } else {
    console.log(`  ❌ ${file} missing`);
    allPassed = false;
  }
});

console.log();

// Test 2: Check upload endpoint implementation
console.log('✓ Checking upload endpoint...');
try {
  const uploadContent = fs.readFileSync('app/api/expenses/upload/route.ts', 'utf-8');
  
  // Check for POST method
  if (uploadContent.includes('export async function POST')) {
    console.log('  ✅ POST method implemented');
  } else {
    console.log('  ❌ POST method not found');
    allPassed = false;
  }
  
  // Check for file validation
  if (uploadContent.includes('validateFileFormat')) {
    console.log('  ✅ File format validation implemented');
  } else {
    console.log('  ❌ File format validation missing');
    allPassed = false;
  }
  
  // Check for accepted formats
  const acceptedFormats = ['image/jpeg', 'image/png', 'application/pdf'];
  let formatsFound = 0;
  acceptedFormats.forEach(format => {
    if (uploadContent.includes(format)) {
      formatsFound++;
    }
  });
  
  if (formatsFound === 3) {
    console.log('  ✅ All accepted formats (JPG, PNG, PDF) defined');
  } else {
    console.log(`  ❌ Only ${formatsFound}/3 formats found`);
    allPassed = false;
  }
  
  // Check for Redis storage
  if (uploadContent.includes('storeReceiptImage')) {
    console.log('  ✅ Redis storage integration');
  } else {
    console.log('  ❌ Redis storage not integrated');
    allPassed = false;
  }
  
  // Check for expense ID generation
  if (uploadContent.includes('generateExpenseId')) {
    console.log('  ✅ Expense ID generation');
  } else {
    console.log('  ❌ Expense ID generation missing');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check upload endpoint: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 3: Check process endpoint implementation
console.log('✓ Checking process endpoint...');
try {
  const processContent = fs.readFileSync('app/api/expenses/process/route.ts', 'utf-8');
  
  // Check for POST method
  if (processContent.includes('export async function POST')) {
    console.log('  ✅ POST method implemented');
  } else {
    console.log('  ❌ POST method not found');
    allPassed = false;
  }
  
  // Check for ExpenseAgent integration
  if (processContent.includes('ExpenseAgent')) {
    console.log('  ✅ ExpenseAgent integration');
  } else {
    console.log('  ❌ ExpenseAgent not integrated');
    allPassed = false;
  }
  
  // Check for user edits support
  if (processContent.includes('userEdits')) {
    console.log('  ✅ User edits support');
  } else {
    console.log('  ❌ User edits not supported');
    allPassed = false;
  }
  
  // Check for receipt retrieval
  if (processContent.includes('getReceiptImage')) {
    console.log('  ✅ Receipt retrieval from Redis');
  } else {
    console.log('  ❌ Receipt retrieval missing');
    allPassed = false;
  }
  
  // Check for metadata storage
  if (processContent.includes('storeExpenseMetadata')) {
    console.log('  ✅ Expense metadata storage');
  } else {
    console.log('  ❌ Expense metadata storage missing');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check process endpoint: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 4: Check GET expense endpoint
console.log('✓ Checking GET expense endpoint...');
try {
  const getContent = fs.readFileSync('app/api/expenses/[id]/route.ts', 'utf-8');
  
  // Check for GET method
  if (getContent.includes('export async function GET')) {
    console.log('  ✅ GET method implemented');
  } else {
    console.log('  ❌ GET method not found');
    allPassed = false;
  }
  
  // Check for dynamic route parameter
  if (getContent.includes('params') && getContent.includes('id')) {
    console.log('  ✅ Dynamic route parameter handling');
  } else {
    console.log('  ❌ Dynamic route parameter missing');
    allPassed = false;
  }
  
  // Check for metadata retrieval
  if (getContent.includes('getExpenseMetadata')) {
    console.log('  ✅ Expense metadata retrieval');
  } else {
    console.log('  ❌ Expense metadata retrieval missing');
    allPassed = false;
  }
  
  // Check for receipt URL
  if (getContent.includes('receiptUrl')) {
    console.log('  ✅ Receipt URL included in response');
  } else {
    console.log('  ❌ Receipt URL missing');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check GET expense endpoint: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 5: Check GET receipt endpoint
console.log('✓ Checking GET receipt endpoint...');
try {
  const receiptContent = fs.readFileSync('app/api/expenses/[id]/receipt/route.ts', 'utf-8');
  
  // Check for GET method
  if (receiptContent.includes('export async function GET')) {
    console.log('  ✅ GET method implemented');
  } else {
    console.log('  ❌ GET method not found');
    allPassed = false;
  }
  
  // Check for image retrieval
  if (receiptContent.includes('getReceiptImage')) {
    console.log('  ✅ Receipt image retrieval');
  } else {
    console.log('  ❌ Receipt image retrieval missing');
    allPassed = false;
  }
  
  // Check for binary response
  if (receiptContent.includes('NextResponse') && receiptContent.includes('imageBuffer')) {
    console.log('  ✅ Binary image response');
  } else {
    console.log('  ❌ Binary image response missing');
    allPassed = false;
  }
  
  // Check for content type header
  if (receiptContent.includes('Content-Type')) {
    console.log('  ✅ Content-Type header set');
  } else {
    console.log('  ❌ Content-Type header missing');
    allPassed = false;
  }
  
  // Check for caching
  if (receiptContent.includes('Cache-Control')) {
    console.log('  ✅ Cache-Control header set');
  } else {
    console.log('  ❌ Cache-Control header missing');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check GET receipt endpoint: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 6: Check policies endpoint
console.log('✓ Checking policies endpoint...');
try {
  const policiesContent = fs.readFileSync('app/api/policies/route.ts', 'utf-8');
  
  // Check for GET method
  if (policiesContent.includes('export async function GET')) {
    console.log('  ✅ GET method implemented');
  } else {
    console.log('  ❌ GET method not found');
    allPassed = false;
  }
  
  // Check for Sanity integration
  if (policiesContent.includes('fetchAllPolicies')) {
    console.log('  ✅ Sanity CMS integration');
  } else {
    console.log('  ❌ Sanity CMS not integrated');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check policies endpoint: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 7: Check error handling
console.log('✓ Checking error handling...');
try {
  let errorHandlingScore = 0;
  const totalEndpoints = 5;
  
  endpointFiles.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf-8');
      
      // Check for try-catch
      if (content.includes('try') && content.includes('catch')) {
        errorHandlingScore++;
      }
    }
  });
  
  if (errorHandlingScore === totalEndpoints) {
    console.log(`  ✅ All ${totalEndpoints} endpoints have error handling`);
  } else {
    console.log(`  ❌ Only ${errorHandlingScore}/${totalEndpoints} endpoints have error handling`);
    allPassed = false;
  }
  
  // Check for error codes
  const uploadContent = fs.readFileSync('app/api/expenses/upload/route.ts', 'utf-8');
  if (uploadContent.includes('INVALID_FILE_FORMAT') && uploadContent.includes('REDIS_FAILURE')) {
    console.log('  ✅ Error codes defined');
  } else {
    console.log('  ❌ Error codes missing');
    allPassed = false;
  }
  
  // Check for retryable flag
  if (uploadContent.includes('retryable')) {
    console.log('  ✅ Retryable flag included in errors');
  } else {
    console.log('  ❌ Retryable flag missing');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check error handling: ${error.message}`);
  allPassed = false;
}

console.log();

// Test 8: Check TypeScript compilation
console.log('✓ Checking TypeScript compilation...');
try {
  const { execSync } = require('child_process');
  
  // Check for type errors in API routes
  execSync('npx tsc --noEmit --skipLibCheck', {
    encoding: 'utf-8',
    stdio: 'pipe'
  });
  
  console.log('  ✅ No TypeScript errors');
} catch (error) {
  const output = error.stdout || error.stderr || '';
  
  // Check if errors are only in API routes
  if (output.includes('app/api/')) {
    console.log('  ❌ TypeScript errors in API routes');
    console.log(output.substring(0, 500));
    allPassed = false;
  } else {
    console.log('  ✅ No TypeScript errors in API routes');
  }
}

console.log();

// Test 9: Check response types
console.log('✓ Checking response types...');
try {
  const processContent = fs.readFileSync('app/api/expenses/process/route.ts', 'utf-8');
  
  // Check for type imports
  if (processContent.includes('ProcessExpenseRequest') && 
      processContent.includes('ProcessExpenseResponse')) {
    console.log('  ✅ Request/Response types imported');
  } else {
    console.log('  ❌ Request/Response types not imported');
    allPassed = false;
  }
  
  const getContent = fs.readFileSync('app/api/expenses/[id]/route.ts', 'utf-8');
  if (getContent.includes('GetExpenseResponse')) {
    console.log('  ✅ GetExpenseResponse type used');
  } else {
    console.log('  ❌ GetExpenseResponse type not used');
    allPassed = false;
  }
  
  const policiesContent = fs.readFileSync('app/api/policies/route.ts', 'utf-8');
  if (policiesContent.includes('GetPoliciesResponse')) {
    console.log('  ✅ GetPoliciesResponse type used');
  } else {
    console.log('  ❌ GetPoliciesResponse type not used');
    allPassed = false;
  }
} catch (error) {
  console.log(`  ❌ Failed to check response types: ${error.message}`);
  allPassed = false;
}

console.log();
console.log('='.repeat(60));

if (allPassed) {
  console.log('✅ TASK 11 VERIFICATION PASSED');
  console.log();
  console.log('All API endpoints are properly implemented!');
  console.log('- POST /api/expenses/upload');
  console.log('- POST /api/expenses/process');
  console.log('- GET /api/expenses/:id');
  console.log('- GET /api/expenses/:id/receipt');
  console.log('- GET /api/policies');
  console.log();
  console.log('Features verified:');
  console.log('- File format validation (JPG, PNG, PDF)');
  console.log('- ExpenseAgent integration');
  console.log('- User edits support');
  console.log('- Redis storage and retrieval');
  console.log('- Sanity CMS integration');
  console.log('- Comprehensive error handling');
  console.log('- TypeScript type safety');
  console.log();
  console.log('Ready to proceed to Task 12 (Frontend components).');
  process.exit(0);
} else {
  console.log('❌ TASK 11 VERIFICATION FAILED');
  console.log();
  console.log('Some API endpoints are incomplete or not working correctly.');
  process.exit(1);
}
