# 5-Hour Build Checklist - ALL 4 SPONSORS

## ✅ Pre-Build Setup (Do This First - 25 minutes)

### 1. Anthropic (5 min)
- [ ] Go to https://console.anthropic.com
- [ ] Sign up / Log in
- [ ] Create API key
- [ ] Save: `ANTHROPIC_API_KEY=sk-ant-xxxxx`

### 2. Sanity (5 min)
- [ ] Go to https://sanity.io
- [ ] Sign up / Log in
- [ ] Create new project: "claimo"
- [ ] Save: `SANITY_PROJECT_ID=xxxxx`
- [ ] Save: `SANITY_DATASET=production`

### 3. Redis (5 min)
- [ ] Install Redis locally: `brew install redis` (Mac) or download from redis.io
- [ ] Start Redis server: `redis-server`
- [ ] Or use Redis Cloud free tier at redis.com
- [ ] Save: `REDIS_URL=redis://localhost:6379` (or cloud URL)

### 4. Skyflow (5 min)
- [ ] Go to https://skyflow.com
- [ ] Sign up / Create vault "claimo-vault"
- [ ] Save: `SKYFLOW_VAULT_ID=xxxxx`
- [ ] Save: `SKYFLOW_VAULT_URL=https://xxxxx.vault.skyflowapis.com`
- [ ] Save: `SKYFLOW_API_KEY=xxxxx`

---

## 📦 Installation Commands

```bash
# Create project
mkdir claimo-agent && cd claimo-agent

# Backend
mkdir backend && cd backend
npm init -y
npm install @anthropic-ai/sdk @sanity/client redis @skyflowapi/node-sdk express cors dotenv multer

# Create .env
cat > .env << EOF
ANTHROPIC_API_KEY=sk-ant-xxxxx
SANITY_PROJECT_ID=xxxxx
SANITY_DATASET=production
REDIS_URL=redis://localhost:6379
SKYFLOW_VAULT_ID=xxxxx
SKYFLOW_VAULT_URL=https://xxxxx.vault.skyflowapis.com
SKYFLOW_API_KEY=xxxxx
PORT=3001
EOF

# Frontend
cd ..
npx create-react-app frontend
cd frontend
npm install axios react-dropzone

# Sanity
cd ..
npm install -g @sanity/cli
sanity init
```

---

## 🔧 Agent Tools (All 4 Sponsors)

### Tool 1: analyze_receipt_image (Anthropic)
- Uses Claude Vision API
- Extracts: vendor, amount, date, category, items
- Returns structured JSON

### Tool 2: store_in_redis (Redis)
- Stores receipt in Redis in-memory store
- Returns Redis key and status
- Fast microsecond access

### Tool 3: fetch_company_policy (Sanity)
- Queries Sanity CMS for policies
- Filters by category + department
- Returns limit, requirements, allowed status

### Tool 4: vault_sensitive_data (Skyflow)
- Vaults PII (names, card numbers)
- Returns tokens
- GDPR/CCPA compliant

### Tool 5: detect_fraud_patterns (Anthropic)
- Analyzes for fraud
- Returns risk score + issues
- Intelligent pattern detection

---

## 🎯 Demo Checklist

### Before Demo:
- [ ] All 4 services working (Anthropic, Redis, Sanity, Skyflow)
- [ ] Redis server running
- [ ] Sanity Studio deployed with 3-4 policies
- [ ] Agent uses all 5 tools
- [ ] Frontend shows sponsor badges
- [ ] 3 test receipts ready

### During Demo:
- [ ] Show agent using all 4 sponsors
- [ ] Display console logs with sponsor emojis
- [ ] Show immediate decision (approved/review/rejected)
- [ ] Show Redis key in results
- [ ] Show Skyflow tokens in results
- [ ] Change policy in Sanity
- [ ] Upload same receipt → different decision

### What NOT to Show (Not in MVP):
- ❌ Expense history
- ❌ "Check status later" feature
- ❌ Finance approval dashboard
- ❌ Status tracking

### Talking Points:
- "Our AI agent integrates 4 services seamlessly"
- "Anthropic provides the intelligence"
- "Redis provides fast in-memory storage"
- "Sanity provides the flexibility"
- "Skyflow provides the security"
- "All working together in one autonomous workflow"

---

## 🏆 Prize Targets

### 🤖 Best Use of Anthropic
**Pitch:** "Claude powers our autonomous agent with Vision API for OCR, tool use for orchestration, and intelligent fraud detection."

### 💾 Best Use of Redis
**Pitch:** "Redis provides lightning-fast in-memory storage for receipt images with microsecond retrieval times, perfect for real-time processing."

### 📋 Best Use of Sanity
**Pitch:** "Sanity is our policy engine - finance teams manage rules without code, changes are instant and auditable."

### 🔒 Best Use of Skyflow
**Pitch:** "Skyflow vaults all PII - employee names, client names, card numbers - making us GDPR/CCPA compliant by design."

**Total Prize Potential: $5,850+**

---

## ⚡ If You Get Stuck

### Hour 1-2: Focus on getting agent working
- Agent must use all 5 tools
- Console logs show sponsor usage
- Basic functionality over polish

### Hour 3: Simple UI is fine
- Focus on showing agent reasoning
- Display which sponsor did what
- Clean but minimal

### Hour 4: Even 2-3 policies is enough
- Meals policy for sales/engineering
- Personal care policy (blocked)
- That's sufficient for demo

### Hour 5: Local demo is OK
- If deployment fails, run locally
- Use ngrok to share
- Demo quality > deployment

---

## 🚀 Success = All 4 Sponsors Visible

Your demo MUST show:
1. ✅ Anthropic analyzing receipt
2. ✅ Redis storing receipt
3. ✅ Sanity querying policy
4. ✅ Skyflow vaulting PII
5. ✅ Immediate decision with reasoning
6. ✅ Policy change in Sanity → different decision

Your demo does NOT need:
- ❌ Expense history
- ❌ User login
- ❌ Finance approval workflows
- ❌ Status tracking
- ❌ "Check back later" features

Focus: Agent intelligence + 4 sponsors working together!

If judges see all 4 sponsors working together, you win! 🎉
