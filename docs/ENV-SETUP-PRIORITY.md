# Environment Variables Setup Guide

## Current Status: ✅ You're Almost Ready!

Based on your `.env` file, here's what you have and what you need:

---

## 🟢 FOR DEVELOPMENT (RIGHT NOW)

### ✅ ALREADY CONFIGURED (You're Good!)

#### 1. **Anthropic Claude** ✅
```bash
ANTHROPIC_API_KEY=sk-ant-api03-1fx2M8Nb... ✅ CONFIGURED
```
**Status:** Ready to use!
- This is for AI agent and vision OCR
- Your key is already set

#### 2. **Skyflow (PII Vault)** ✅
```bash
SKYFLOW_VAULT_ID=c4b1c67fb2bc45998692d2df14dd5279 ✅
SKYFLOW_VAULT_URL=https://va37da9658141.vault.skyflowapis-preview.com ✅
SKYFLOW_CLIENT_ID=f2c6da6d99fb4b1181fe1d513c18c409 ✅
SKYFLOW_CREDENTIALS_PATH=./credentials.json ✅
```
**Status:** Fully configured!
- All Skyflow credentials are set
- Vault "Detect26235" is ready

#### 3. **Sanity CMS** ✅
```bash
SANITY_PROJECT_ID=i6pqxszy ✅
SANITY_DATASET=production ✅
```
**Status:** Configured!
- Project ID and dataset are set
- You can read policies (write token optional for now)

---

### ⚠️ NEEDS SETUP (For Full Functionality)

#### 4. **Redis** ⚠️ CHOOSE ONE OPTION:

**Current Config:**
```bash
UPSTASH_REDIS_REST_URL="https://poetic-gelding-40001.upstash.io"
UPSTASH_REDIS_REST_TOKEN="AZxBAAIncDJhNDBlMWViYzJjMWY0ZGJmYjVlZGFiZjNmMDNmYWMwZnAyNDAwMDE"
REDIS_URL=redis://localhost:6379
```

**Option A: Use Upstash (Easiest - Already Configured!)** ✅
Your Upstash credentials are already in the file. Just verify they work:
```bash
# Test if Upstash is working
curl https://poetic-gelding-40001.upstash.io
```

**Option B: Use Local Redis (For Development)**
```bash
# Install Redis
brew install redis  # macOS
# or
sudo apt-get install redis  # Linux

# Start Redis
redis-server

# Your .env already has:
REDIS_URL=redis://localhost:6379  ✅
```

**Recommendation:** Try Upstash first (already configured), fall back to local Redis if needed.

---

## 🎯 MINIMUM TO START DEVELOPMENT NOW

You need **ONLY ONE** of these to work:

### Scenario 1: Test Without Redis (Limited)
```bash
# You can test the frontend and basic flow
# But upload/process won't work without Redis
npm run dev
```

### Scenario 2: Full Development (Recommended)
```bash
# Option A: Use Upstash (already configured)
# Just run the app - it should work!
npm run dev

# Option B: Use Local Redis
redis-server  # In one terminal
npm run dev   # In another terminal
```

---

## 📋 WHAT EACH SERVICE DOES

| Service | Purpose | When It's Used | Required? |
|---------|---------|----------------|-----------|
| **Anthropic** ✅ | AI agent + OCR | Receipt analysis, decision making | **YES** |
| **Redis** ⚠️ | Temp storage | Store receipts & metadata (7 days) | **YES** |
| **Sanity** ✅ | Policy management | Fetch expense policies | **YES** |
| **Skyflow** ✅ | PII security | Tokenize sensitive data | **YES** |

---

## 🚀 QUICK START (RIGHT NOW)

### Step 1: Verify Your Setup
```bash
# Check if all required vars are set
node -e "
console.log('Anthropic:', process.env.ANTHROPIC_API_KEY ? '✅' : '❌');
console.log('Redis:', process.env.REDIS_URL ? '✅' : '❌');
console.log('Sanity:', process.env.SANITY_PROJECT_ID ? '✅' : '❌');
console.log('Skyflow:', process.env.SKYFLOW_VAULT_ID ? '✅' : '❌');
"
```

### Step 2: Choose Redis Option
```bash
# Option A: Test Upstash (already configured)
# Just run the app!

# Option B: Start Local Redis
redis-server
```

### Step 3: Run Development Server
```bash
npm run dev
```

### Step 4: Test the App
Visit `http://localhost:3000` and try uploading a receipt!

---

## 🔧 TROUBLESHOOTING

### If Redis Fails:
```bash
# Check if Upstash is working
curl https://poetic-gelding-40001.upstash.io

# Or install local Redis
brew install redis
redis-server
```

### If Sanity Fails:
```bash
# Verify project ID
# Go to https://sanity.io/manage
# Check if project "i6pqxszy" exists
```

### If Skyflow Fails:
```bash
# Check if credentials.json exists
ls -la credentials.json

# Verify vault is active
# Go to https://skyflow.com/dashboard
```

---

## 🌐 FOR DEPLOYMENT (LATER)

When you're ready to deploy to production:

### 1. **Create `.env.production`**
```bash
# Copy your .env
cp .env .env.production

# Update for production:
NODE_ENV=production
```

### 2. **Vercel Deployment**
If deploying to Vercel:
```bash
# Install Vercel CLI
npm i -g vercel

# Add environment variables
vercel env add ANTHROPIC_API_KEY
vercel env add REDIS_URL
vercel env add SANITY_PROJECT_ID
vercel env add SKYFLOW_VAULT_ID
# ... add all others

# Deploy
vercel deploy --prod
```

### 3. **Production Redis Options**
- **Upstash** (recommended for Vercel) - Already configured!
- **Vercel KV** (also powered by Upstash)
- **AWS ElastiCache** (if deploying to AWS)
- **Redis Cloud** (managed Redis)

### 4. **Production Checklist**
- [ ] All environment variables in production
- [ ] Redis has proper TTL settings
- [ ] Sanity policies are configured
- [ ] Skyflow vault is production-ready
- [ ] Error logging is configured
- [ ] Rate limiting is enabled

---

## 📊 SUMMARY

### ✅ You Have (Ready Now):
- Anthropic API key
- Skyflow vault fully configured
- Sanity CMS project
- Upstash Redis credentials

### ⚠️ You Need (Choose One):
- **Either:** Verify Upstash works (already configured)
- **Or:** Install local Redis for development

### 🎯 Next Steps:
1. **Try running the app** - Your Upstash might already work!
   ```bash
   npm run dev
   ```

2. **If Redis fails**, install local Redis:
   ```bash
   brew install redis
   redis-server
   ```

3. **Test the workflow** at `http://localhost:3000`

---

## 💡 RECOMMENDATION

**For Development NOW:**
- Use your existing Upstash Redis (already configured)
- If that doesn't work, install local Redis
- Everything else is ready!

**For Production LATER:**
- Keep using Upstash (perfect for Vercel)
- Or switch to your preferred Redis provider
- Add production environment variables to your deployment platform

---

## 🆘 Need Help?

If something doesn't work:
1. Check the error message
2. Verify the service is accessible
3. Check the docs in `/docs` folder
4. Run verification scripts: `node scripts/verify-task*.js`

**You're 95% ready to start development!** Just verify Redis works and you're good to go! 🚀
