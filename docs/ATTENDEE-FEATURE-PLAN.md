# Attendee Information Feature - Implementation Plan

## 🎯 Your Requirement

**For team dinners and client meetings, the system should:**

1. Detect if it's a team/client dinner (Meals & Entertainment category)
2. Prompt user to enter attendee information:
   - Name
   - Role/Position
   - Company (for clients)
   - Employee ID (for internal staff)
3. Vault this PII in Skyflow
4. Use attendee info for fraud detection
5. Validate attendees against employee directory

---

## ❌ Current State: NOT IMPLEMENTED

### What's Missing:

1. ❌ No attendee data fields in types
2. ❌ No UI form for entering attendees
3. ❌ No prompt when category is "Meals & Entertainment"
4. ❌ No validation of attendee information
5. ❌ No fraud detection based on attendees
6. ❌ No employee directory integration

### What Exists:

✅ Basic PII detection (names in receipt text)
✅ Skyflow vaulting infrastructure (needs table setup)
✅ Form for basic expense data
✅ Category detection

---

## 🔧 Implementation Plan

### Phase 1: Data Model Updates

#### 1.1 Add Attendee Types

**File:** `types/index.ts`

```typescript
/**
 * Attendee at a meal/meeting
 */
export interface Attendee {
  name: string;
  role: string;
  company?: string; // For clients
  employeeId?: string; // For internal staff
  isClient: boolean;
}

/**
 * Meal/Entertainment specific metadata
 */
export interface MealMetadata {
  attendees: Attendee[];
  purpose: string; // "Team dinner", "Client meeting", etc.
  location: string; // Restaurant/venue
}

/**
 * Extended receipt data with meal metadata
 */
export interface ExtractedReceiptData {
  // ... existing fields ...
  mealMetadata?: MealMetadata; // NEW
}
```

---

### Phase 2: UI Updates

#### 2.1 Add Conditional Attendee Form

**File:** `components/ExtractedDataForm.tsx`

Add after category selection:

```typescript
{/* Show attendee form if Meals & Entertainment */}
{formData.category === 'Meals & Entertainment' && (
  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
    <h3 className="text-md font-medium text-gray-900 mb-4">
      Meal/Entertainment Details Required
    </h3>
    
    <div className="space-y-4">
      {/* Purpose */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Purpose *
        </label>
        <select
          name="mealPurpose"
          value={formData.mealPurpose}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300"
        >
          <option value="">Select purpose...</option>
          <option value="team_dinner">Team Dinner</option>
          <option value="client_meeting">Client Meeting</option>
          <option value="business_lunch">Business Lunch</option>
          <option value="conference">Conference/Event</option>
        </select>
      </div>

      {/* Attendees */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Attendees * (Required for fraud prevention)
        </label>
        
        {attendees.map((attendee, index) => (
          <div key={index} className="mb-4 p-3 bg-white rounded border">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Full Name *"
                value={attendee.name}
                onChange={(e) => updateAttendee(index, 'name', e.target.value)}
                className="rounded-md border-gray-300"
              />
              <input
                type="text"
                placeholder="Role/Position *"
                value={attendee.role}
                onChange={(e) => updateAttendee(index, 'role', e.target.value)}
                className="rounded-md border-gray-300"
              />
              <select
                value={attendee.isClient ? 'client' : 'employee'}
                onChange={(e) => updateAttendee(index, 'type', e.target.value)}
                className="rounded-md border-gray-300"
              >
                <option value="employee">Internal Employee</option>
                <option value="client">External Client</option>
              </select>
              {attendee.isClient ? (
                <input
                  type="text"
                  placeholder="Company Name *"
                  value={attendee.company}
                  onChange={(e) => updateAttendee(index, 'company', e.target.value)}
                  className="rounded-md border-gray-300"
                />
              ) : (
                <input
                  type="text"
                  placeholder="Employee ID (optional)"
                  value={attendee.employeeId}
                  onChange={(e) => updateAttendee(index, 'employeeId', e.target.value)}
                  className="rounded-md border-gray-300"
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => removeAttendee(index)}
              className="mt-2 text-sm text-red-600 hover:text-red-800"
            >
              Remove
            </button>
          </div>
        ))}
        
        <button
          type="button"
          onClick={addAttendee}
          className="mt-2 text-sm text-blue-600 hover:text-blue-800"
        >
          + Add Attendee
        </button>
      </div>
    </div>
  </div>
)}
```

---

### Phase 3: Skyflow Integration

#### 3.1 Update Skyflow Schema

**Table:** `pii_data` (needs these additional columns)

| Column | Type | Description |
|--------|------|-------------|
| `attendee_name` | STRING | Full name of attendee |
| `attendee_role` | STRING | Role/position |
| `attendee_company` | STRING | Company (for clients) |
| `attendee_employee_id` | STRING | Employee ID (for staff) |
| `is_client` | BOOLEAN | Whether attendee is external client |

#### 3.2 Update PII Vaulting

**File:** `lib/skyflow/pii-detector.ts`

```typescript
export function detectPII(data: ExtractedReceiptData): PIIDetectionResult {
  // ... existing detection ...
  
  // NEW: Detect attendee PII
  if (data.mealMetadata?.attendees) {
    data.mealMetadata.attendees.forEach((attendee, index) => {
      result.hasPII = true;
      result.fieldsToVault[`attendee_${index}_name`] = attendee.name;
      if (attendee.company) {
        result.fieldsToVault[`attendee_${index}_company`] = attendee.company;
      }
    });
  }
  
  return result;
}
```

---

### Phase 4: Fraud Detection Enhancement

#### 4.1 Add Attendee-Based Fraud Checks

**File:** `lib/fraud/detector.ts`

```typescript
// NEW: Check for suspicious attendee patterns
function checkAttendeePatterns(data: ExtractedReceiptData): FraudIndicator[] {
  const indicators: FraudIndicator[] = [];
  
  if (data.category === 'Meals & Entertainment') {
    // Check if attendees are provided
    if (!data.mealMetadata?.attendees || data.mealMetadata.attendees.length === 0) {
      indicators.push({
        type: 'MISSING_ATTENDEES',
        severity: 'HIGH',
        description: 'Meal expense missing required attendee information',
        recommendation: 'REVIEW',
      });
    }
    
    // Check for excessive attendees vs amount
    const attendeeCount = data.mealMetadata?.attendees.length || 0;
    const amountPerPerson = data.totalAmount / attendeeCount;
    
    if (amountPerPerson > 100) {
      indicators.push({
        type: 'EXCESSIVE_AMOUNT_PER_PERSON',
        severity: 'MEDIUM',
        description: `$${amountPerPerson.toFixed(2)} per person is unusually high`,
        recommendation: 'REVIEW',
      });
    }
    
    // Check for duplicate names
    const names = data.mealMetadata?.attendees.map(a => a.name.toLowerCase()) || [];
    const uniqueNames = new Set(names);
    if (names.length !== uniqueNames.size) {
      indicators.push({
        type: 'DUPLICATE_ATTENDEES',
        severity: 'HIGH',
        description: 'Duplicate attendee names detected',
        recommendation: 'REJECT',
      });
    }
  }
  
  return indicators;
}
```

---

### Phase 5: Policy Updates

#### 5.1 Add Attendee Requirements to Policies

**File:** `lib/sanity/schema.ts`

```typescript
{
  name: 'requiresAttendees',
  title: 'Requires Attendee Information',
  type: 'boolean',
  description: 'Whether this category requires attendee details',
  initialValue: false,
}
```

**Update Sanity policies:**
- Meals & Entertainment → `requiresAttendees: true`
- Travel → `requiresAttendees: false`
- etc.

---

## 🚀 Implementation Steps

### Step 1: Update Types (5 minutes)

Add `Attendee`, `MealMetadata` interfaces to `types/index.ts`

### Step 2: Update UI Form (30 minutes)

Add conditional attendee form to `ExtractedDataForm.tsx`

### Step 3: Update Skyflow Schema (10 minutes)

Add attendee columns to `pii_data` table in Skyflow

### Step 4: Update PII Detection (15 minutes)

Modify `pii-detector.ts` to detect attendee PII

### Step 5: Update Fraud Detection (20 minutes)

Add attendee-based fraud checks to `detector.ts`

### Step 6: Update Policies (10 minutes)

Add `requiresAttendees` field to Sanity schema

### Step 7: Testing (30 minutes)

Test with various scenarios:
- Team dinner with 3 employees
- Client meeting with 2 employees + 1 client
- Missing attendees (should flag for review)
- Duplicate names (should flag as fraud)

---

## 📊 Expected Behavior After Implementation

### Scenario 1: Team Dinner

1. User uploads receipt: "The Steakhouse - $250"
2. AI extracts: Category = "Meals & Entertainment"
3. **Form prompts:** "This is a meal expense. Please provide attendee information."
4. User enters:
   - John Smith, Senior Engineer, Employee
   - Sarah Johnson, Product Manager, Employee
   - Mike Chen, VP Sales, Employee
5. **Skyflow vaults** all three names
6. **Fraud check:** $250 / 3 people = $83/person (reasonable)
7. **Decision:** APPROVED

### Scenario 2: Client Meeting

1. User uploads receipt: "Fancy Restaurant - $400"
2. Category = "Meals & Entertainment"
3. **Form prompts** for attendees
4. User enters:
   - John Smith, Account Manager, Employee
   - Lisa Wong, CEO, Acme Corp (Client)
5. **Skyflow vaults** names and company
6. **Fraud check:** $400 / 2 people = $200/person (high, but client meeting)
7. **Decision:** NEEDS_REVIEW (high amount per person)

### Scenario 3: Missing Attendees (Fraud)

1. User uploads receipt: "Restaurant - $300"
2. Category = "Meals & Entertainment"
3. User **skips attendee form** (tries to submit without)
4. **Validation error:** "Attendee information required for meal expenses"
5. **Cannot submit** until attendees are added

---

## 🎯 Benefits

1. **Fraud Prevention** - Can't claim fake team dinners
2. **Compliance** - Audit trail of who attended
3. **PII Protection** - Names vaulted in Skyflow
4. **Validation** - Can verify against employee directory
5. **Reporting** - Track client entertainment spending

---

## ⏱️ Time Estimate

**Total implementation time: ~2 hours**

- Types & data model: 15 min
- UI form updates: 45 min
- Skyflow integration: 20 min
- Fraud detection: 20 min
- Policy updates: 10 min
- Testing: 30 min

---

## 🤔 Do You Want Me to Implement This?

I can add this feature for you! It would make your expense system much more robust for team dinners and client meetings.

Would you like me to:
1. ✅ Implement the full attendee feature
2. ✅ Set up Skyflow schema for attendees
3. ✅ Add fraud detection for attendees
4. ✅ Update the UI form

Let me know and I'll start implementing! 🚀

