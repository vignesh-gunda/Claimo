# Simplified 5-Hour MVP - No History, No Dashboard

## 🎯 What We're Building

**A simple, linear flow:**
1. User uploads receipt
2. Agent processes it (using all 4 sponsors)
3. User gets immediate decision
4. Done!

**That's it!** No history, no dashboard, no "check back later."

---

## ✅ What's INCLUDED (Must Have)

### Core Features:
- ✅ Upload receipt image
- ✅ Agent processes with visible reasoning
- ✅ Uses all 4 sponsors:
  - 🤖 Anthropic (Vision + Agent + Fraud)
  - 💾 Redis (Fast in-memory receipt storage)
  - 📋 Sanity (Policy queries)
  - 🔒 Skyflow (PII vaulting)
- ✅ Immediate decision:
  - "✅ APPROVED"
  - "⚠️ NEEDS REVIEW"
  - "❌ REJECTED"
- ✅ Change policy in Sanity → different decision

### Technical:
- ✅ Local Node.js server
- ✅ Redis for receipt storage
- ✅ Simplified Skyflow (basic tokenization)
- ✅ Single API endpoint: POST /api/process-expense

---

## ❌ What's EXCLUDED (Not Needed)

### Features We're Skipping:
- ❌ Expense history dashboard
- ❌ "View past expenses"
- ❌ Finance approval workflows
- ❌ Status tracking
- ❌ "Check back later" feature
- ❌ User authentication
- ❌ Real-time updates (WebSocket)
- ❌ Multiple users
- ❌ Reporting/analytics

### Technical We're Skipping:
- ❌ Full Skyflow SDK (using simplified version)
- ❌ Redis persistence configuration (using default)
- ❌ Complex error handling
- ❌ Production-grade security

---

## 🎬 User Experience (Simple!)

### What User Sees:

```
┌─────────────────────────────────────┐
│  🎯 Claimo                          │
│  AI Agent-Powered Expense Mgmt      │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Department: [Sales ▼]              │
│                                     │
│  📸 Drag & Drop Receipt Here        │
│  or click to upload                 │
└─────────────────────────────────────┘

[After upload]

┌─────────────────────────────────────┐
│  🤖 Agent Processing...             │
│                                     │
│  🤖 Anthropic: Analyzing receipt... │
│  💾 Redis: Storing receipt...       │
│  📋 Sanity: Fetching policy...      │
│  🔒 Skyflow: Vaulting PII...        │
│  🤖 Anthropic: Fraud detection...   │
│                                     │
│  ✅ DECISION: APPROVED              │
│                                     │
│  Vendor: Starbucks                  │
│  Amount: $47.32                     │
│  Category: Meals                    │
│  Policy: Within $75 limit           │
│  Risk Score: 5/100                  │
│                                     │
│  Redis Key: receipt:exp_123         │
│  Skyflow Tokens: token_emp_xyz      │
│                                     │
│  [Upload Another Receipt]           │
└─────────────────────────────────────┘
```

**That's the entire UI!** No history, no dashboard, no navigation.

---

## 💾 Data Storage (Simplified)

### What Gets Stored:

**Redis:**
- ✅ Receipt images (1 hour expiration for demo)
- ✅ Receipt metadata

**Sanity:**
- ✅ Expense policies (permanent)

**Skyflow:**
- ✅ PII tokens (permanent)

**In-Memory (Lost after restart):**
- ⚠️ Agent reasoning
- ⚠️ Processing results

**Not Stored At All:**
- ❌ User sessions
- ❌ Expense history
- ❌ Approval status
- ❌ Finance team actions

### Why This Works:

For a **demo**, you only need to show:
1. Upload receipt
2. Agent processes it
3. Get decision

You don't need to retrieve it later!

---

## 🎯 Demo Flow (3 Minutes)

### Scenario 1: Approved (60 sec)
```
"Let me upload a Starbucks receipt..."
[Upload $45 receipt]
[Show agent using all 4 sponsors]
Result: ✅ APPROVED - Within $75 limit
```

### Scenario 2: Rejected (60 sec)
```
"Now a hair salon receipt for Engineering..."
[Upload $150 receipt]
[Show agent reasoning]
Result: ❌ REJECTED - Personal Care not allowed
```

### Scenario 3: Policy Change (60 sec)
```
"Finance can update policies instantly..."
[Open Sanity Studio]
[Change meal limit $75 → $50]
[Upload $60 receipt]
Result: ⚠️ NEEDS REVIEW - Exceeds new $50 limit
```

**Done!** No need to show history or approval workflows.

---

## 🤔 If Judges Ask...

### "Can users see their past expenses?"

**Answer:**
"Not in this 5-hour MVP. We focused on the hard part - the AI agent's intelligence and integrating 4 services seamlessly. Adding expense history is straightforward CRUD operations we'd add in production with DynamoDB."

### "What happens after 'NEEDS REVIEW'?"

**Answer:**
"In production, this would go to a finance dashboard. For this demo, we're proving the agent can make intelligent decisions autonomously. The approval UI is just a form - the intelligence is what's impressive here."

### "Where is the data stored?"

**Answer:**
"Receipts in Redis with 1-hour expiration, policies in Sanity, PII in Skyflow. For this demo, we're using Redis for fast in-memory access. In production, we'd add Redis persistence or use it as a cache with S3 backup."

---

## ✅ Success Criteria

### Your demo is successful if:
1. ✅ Agent processes receipt
2. ✅ All 4 sponsors visible in action
3. ✅ Immediate decision shown
4. ✅ Policy change → different decision
5. ✅ Judges understand the value

### Your demo does NOT need:
- ❌ Expense history
- ❌ Multiple users
- ❌ Finance workflows
- ❌ Production-grade features

---

## 🚀 Bottom Line

**Focus on:**
- Agent intelligence (impressive!)
- 4 sponsors working together (prize-worthy!)
- Policy flexibility (differentiator!)

**Don't waste time on:**
- CRUD operations
- Dashboards
- User management
- Status tracking

**Result:** Clean, impressive 5-hour demo that wins prizes! 🎉
