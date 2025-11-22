# 🧪 Testing Guide for Claimo

This guide explains how to test each completed task and verify the implementation.

---

## 🎯 Testing Philosophy

For each task, we provide multiple ways to verify completion:

1. **Automated Tests** - Jest unit tests
2. **Type Checking** - TypeScript compilation
3. **Verification Scripts** - Custom validation scripts
4. **Manual Inspection** - Visual code review

---

## ✅ Task 2: Core Data Models and Types

### **Quick Verification:**

```bash
# Run the verification script
node scripts/verify-task2.js
```

### **Detailed Testing:**

#### **1. Run Unit Tests:**
```bash
# Run all tests
npm test

# Run only type tests
npm test -- __tests__/types.test.ts

# Run tests in watch mode
npm run test:watch
```

**Expected Output:**
```
✓ ExpenseCategory type accepts valid values
✓ DecisionType accepts valid values
✓ SponsorService accepts valid values
✓ ErrorCode enum has all required codes
✓ ReceiptItem has correct structure
✓ ExtractedReceiptData has correct structure
✓ ExpensePolicy has correct structure
✓ FraudAnalysisResult has correct structure
✓ ExpenseDecision has correct structure
✓ ErrorResponse has correct structure
✓ PolicyViolation types are compatible
✓ Optional fields work correctly
✓ Risk score is constrained to 0-100 range
✓ Confidence scores are between 0 and 1

Test Suites: 1 passed, 1 total
Tests:       14 passed, 14 total
```

#### **2. TypeScript Compilation:**
```bash
# Check for TypeScript errors
npx tsc --noEmit
```

**Expected Output:** No errors

#### **3. Check Type Exports:**
```bash
# Verify all types can be imported
node -e "const types = require('./types/index.ts'); console.log('✅ All types exported successfully');"
```

#### **4. Manual Inspection:**

Open `types/index.ts` and verify:
- ✅ All interfaces are properly defined
- ✅ All enums have correct values
- ✅ All types are exported
- ✅ Documentation comments are present
- ✅ No TypeScript errors in the file

---

## 📊 What Each Test Validates

### **Type Assignment Tests:**
- Validates that type aliases accept correct values
- Ensures enum values are properly defined
- Tests type safety at compile time

### **Interface Structure Tests:**
- Validates that interfaces have all required fields
- Tests that objects can be created with correct structure
- Ensures optional fields work correctly

### **Type Compatibility Tests:**
- Tests that related types work together
- Validates optional vs required fields
- Ensures type unions work correctly

### **Type Safety Tests:**
- Runtime validation of constraints (e.g., 0-100 range)
- Tests that confidence scores are between 0 and 1
- Validates data integrity

---

## 🔍 Verification Checklist

Use this checklist to manually verify Task 2:

- [ ] **File exists:** `types/index.ts` is created
- [ ] **No TypeScript errors:** `npx tsc --noEmit` passes
- [ ] **All exports present:** Check for 30+ type definitions
- [ ] **Tests exist:** `__tests__/types.test.ts` is created
- [ ] **Tests pass:** `npm test` shows all green
- [ ] **Verification script passes:** `node scripts/verify-task2.js` succeeds

---

## 🎯 Requirements Coverage

Task 2 validates these requirements:

| Requirement | What's Tested | How |
|-------------|---------------|-----|
| **1.4** | Receipt data structure | `ExtractedReceiptData` interface |
| **1.5** | Confidence scores | `ConfidenceScores` interface |
| **2.1** | Expense categorization | `ExpenseCategory` type |
| **4.3** | Risk score (0-100) | `FraudAnalysisResult` interface |
| **6.1** | Decision types | `DecisionType` type |
| **6.2** | Agent reasoning | `AgentReasoning` interface |

---

## 🚀 Running Tests for Future Tasks

### **Task 3: Redis Storage Layer**
```bash
# Run Redis-specific tests
npm test -- __tests__/redis.test.ts

# Verify Task 3
node scripts/verify-task3.js
```

### **Task 4: Sanity CMS Integration**
```bash
# Run Sanity-specific tests
npm test -- __tests__/sanity.test.ts

# Verify Task 4
node scripts/verify-task4.js
```

### **Task 5: Skyflow PII Vaulting**
```bash
# Run Skyflow-specific tests
npm test -- __tests__/skyflow.test.ts

# Verify Task 5
node scripts/verify-task5.js
```

---

## 📈 Test Coverage

To see test coverage:

```bash
# Run tests with coverage
npm test -- --coverage

# View coverage report
open coverage/lcov-report/index.html
```

---

## 🐛 Troubleshooting

### **Tests fail with "Cannot find module":**
```bash
# Reinstall dependencies
npm install

# Clear Jest cache
npx jest --clearCache
```

### **TypeScript errors:**
```bash
# Check specific file
npx tsc types/index.ts --noEmit

# Rebuild TypeScript
rm -rf tsconfig.tsbuildinfo
npx tsc --noEmit
```

### **Verification script fails:**
```bash
# Run with verbose output
node scripts/verify-task2.js --verbose

# Check individual components
npx tsc --noEmit
npm test
```

---

## 📚 Testing Best Practices

### **For Each Task:**

1. **Write tests first** (TDD approach) or alongside implementation
2. **Run tests frequently** during development
3. **Verify with scripts** before marking task complete
4. **Check TypeScript** compilation regularly
5. **Review code manually** for quality

### **Test Structure:**

```typescript
describe('Feature Name', () => {
  describe('Sub-feature', () => {
    test('should do something specific', () => {
      // Arrange
      const input = createTestData();
      
      // Act
      const result = functionUnderTest(input);
      
      // Assert
      expect(result).toBe(expected);
    });
  });
});
```

---

## 🎓 Learning Resources

- **Jest Documentation:** https://jestjs.io/docs/getting-started
- **TypeScript Testing:** https://www.typescriptlang.org/docs/handbook/testing.html
- **fast-check (PBT):** https://fast-check.dev/

---

## ✅ Success Criteria

A task is successfully completed when:

1. ✅ All unit tests pass
2. ✅ TypeScript compilation succeeds
3. ✅ Verification script passes
4. ✅ Manual code review looks good
5. ✅ Requirements are validated
6. ✅ No console errors or warnings

---

**Current Status:** Task 2 ✅ Complete and Verified!

**Next:** Ready to proceed to Task 3 (Redis Storage Layer)


---

## ✅ Task 3: Redis Storage Layer

### **Quick Verification:**

```bash
# Run the verification script
node scripts/verify-task3.js
```

### **Detailed Testing:**

#### **1. Run Unit Tests:**
```bash
# Run all Redis tests
npm test -- __tests__/redis.test.ts

# Run in watch mode
npm run test:watch -- __tests__/redis.test.ts
```

**Expected Output:**
```
✓ generateExpenseId creates unique IDs
✓ generateExpenseId format is correct
✓ multiple IDs are unique
✓ isValidExpenseId accepts valid IDs
✓ isValidExpenseId rejects invalid IDs
✓ generateRedisKey creates correct format
✓ parseExpenseIdFromKey extracts ID correctly
✓ calculateBackoff uses exponential backoff
✓ withRetry succeeds on first attempt
✓ withRetry retries on failure
✓ withRetry throws after max attempts
✓ RedisRetryError contains correct information
✓ RedisExpenseMetadata has correct structure

Test Suites: 1 passed, 1 total
Tests:       22 passed, 22 total
```

#### **2. Run Integration Tests (requires Redis):**
```bash
# Run integration tests
npm test -- __tests__/redis.integration.test.ts

# Skip integration tests
SKIP_INTEGRATION_TESTS=1 npm test
```

**Note:** Integration tests require a running Redis instance.

#### **3. TypeScript Compilation:**
```bash
npx tsc --noEmit
```

**Expected Output:** No errors

#### **4. Manual Testing:**

Test Redis connection:
```bash
# Start Redis (if local)
redis-server

# Or check if Redis is running
redis-cli ping
# Should return: PONG
```

---

## 📊 What Task 3 Tests Validate

### **ID Generation Tests:**
- Validates unique expense ID generation
- Tests ID format: `exp_<timestamp>_<random>`
- Ensures IDs are cryptographically unique
- Validates ID format checking

### **Redis Key Tests:**
- Tests Redis key generation
- Validates key parsing
- Ensures correct key format

### **Retry Logic Tests:**
- Tests exponential backoff (100ms, 200ms, 400ms)
- Validates 3 retry attempts
- Tests retry callbacks
- Validates RedisRetryError structure

### **Storage Tests (Integration):**
- Tests receipt image storage and retrieval
- Tests metadata storage and updates
- Tests TTL management
- Tests data deletion
- Tests complex data structures

---

## 🔍 Task 3 Verification Checklist

Use this checklist to manually verify Task 3:

- [ ] **Files exist:** All 4 Redis files created
- [ ] **No TypeScript errors:** `npx tsc --noEmit` passes
- [ ] **Unit tests pass:** 22 tests passing
- [ ] **Retry logic:** 3 attempts with exponential backoff
- [ ] **ID generation:** Unique IDs with correct format
- [ ] **Verification script passes:** `node scripts/verify-task3.js` succeeds

---

## 🎯 Task 3 Requirements Coverage

| Requirement | What's Tested | How |
|-------------|---------------|-----|
| **1.2** | Store receipt in Redis | `storeReceiptImage()` function |
| **1.3** | Generate unique expense ID | `generateExpenseId()` function |
| **10.3** | Retry 3 times | `withRetry()` with exponential backoff |

---

## 🚀 Running Integration Tests

Integration tests require a running Redis instance:

### **Option A: Local Redis**
```bash
# Install Redis
brew install redis  # macOS
sudo apt-get install redis-server  # Ubuntu

# Start Redis
redis-server

# Run integration tests
npm test -- redis.integration.test.ts
```

### **Option B: Docker Redis**
```bash
# Start Redis in Docker
docker run -d -p 6379:6379 redis:latest

# Run integration tests
npm test -- redis.integration.test.ts

# Stop Redis
docker stop $(docker ps -q --filter ancestor=redis:latest)
```

### **Option C: Upstash (Cloud)**
```bash
# Set REDIS_URL in .env to your Upstash URL
# Run integration tests
npm test -- redis.integration.test.ts
```

---

## 📈 Test Coverage for Task 3

```bash
# Run with coverage
npm test -- __tests__/redis.test.ts --coverage

# View coverage report
open coverage/lcov-report/index.html
```

**Expected Coverage:**
- ID Generation: 100%
- Retry Logic: 100%
- Key Management: 100%
- Storage Functions: Requires integration tests

---

**Current Status:** Task 3 ✅ Complete and Verified!

**Next:** Ready to proceed to Task 4 (Sanity CMS Integration)
