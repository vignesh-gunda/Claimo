# 🔑 Environment Setup Instructions

Your `.env` file has been created! Follow these steps to fill in your API keys.

---

## 📋 Quick Checklist

- [ ] Anthropic API Key
- [ ] Redis URL
- [ ] Sanity Project ID & Dataset
- [ ] Skyflow Vault credentials

---

## 1️⃣ Anthropic (AI Agent & Vision API)

**What it does:** Powers the AI agent and receipt OCR

**How to get it:**

1. Go to https://console.anthropic.com
2. Sign up or log in
3. Click on **"API Keys"** in the sidebar
4. Click **"Create Key"**
5. Copy the key (starts with `sk-ant-`)
6. Paste it in `.env`:
   ```
   ANTHROPIC_API_KEY=sk-ant-api03-xxxxx
   ```

**Cost:** Pay-as-you-go, ~$3 per 1M input tokens

---

## 2️⃣ Redis (In-Memory Storage)

**What it does:** Stores receipt images temporarily

**Option A: Local Redis (Free, requires installation)**

1. Install Redis:
   ```bash
   # macOS
   brew install redis
   brew services start redis
   
   # Ubuntu/Debian
   sudo apt-get install redis-server
   sudo systemctl start redis
   ```

2. Keep this in `.env`:
   ```
   REDIS_URL=redis://localhost:6379
   ```

**Option B: Upstash Redis (Recommended - Free tier, no installation)**

1. Go to https://upstash.com
2. Sign up with GitHub or email
3. Click **"Create Database"**
4. Choose a region close to you
5. Copy the **"Redis URL"** from the dashboard
6. Update `.env`:
   ```
   REDIS_URL=rediss://default:xxxxx@us1-xxxxx.upstash.io:6379
   ```

**Cost:** Upstash free tier: 10,000 commands/day

---

## 3️⃣ Sanity (Policy Management CMS)

**What it does:** Manages expense policies dynamically

**How to get it:**

1. Go to https://sanity.io
2. Sign up or log in
3. Click **"Create Project"**
4. Choose a project name (e.g., "claimo-policies")
5. Select **"Clean project"**
6. Go to **Settings → API**
7. Copy your **Project ID** and **Dataset** name
8. Update `.env`:
   ```
   SANITY_PROJECT_ID=abc123xyz
   SANITY_DATASET=production
   ```

**Optional:** If you need write access from backend:
- In Sanity dashboard, go to **Settings → API → Tokens**
- Create a token with **Editor** permissions
- Add to `.env`:
  ```
  SANITY_TOKEN=skxxxxx
  ```

**Cost:** Free tier: 100k API requests/month

---

## 4️⃣ Skyflow (PII Vault)

**What it does:** Securely tokenizes sensitive data (names, credit cards)

**How to get it:**

1. Go to https://skyflow.com
2. Sign up for an account
3. Create a new **Vault**
4. Go to **Settings → API Credentials**
5. Copy:
   - **Vault ID**
   - **Vault URL** (looks like `https://xxxxx.vault.skyflowapis.com`)
   - **API Key** or create a Service Account
6. Update `.env`:
   ```
   SKYFLOW_VAULT_ID=your-vault-id
   SKYFLOW_VAULT_URL=https://xxxxx.vault.skyflowapis.com
   SKYFLOW_API_KEY=your-api-key
   ```

**Note:** Skyflow setup is more complex. For initial development, you can use mock values and implement a simplified version.

**Cost:** Contact Skyflow for pricing (enterprise product)

---

## 🚀 Quick Start (Minimal Setup)

If you want to start developing immediately, you only need:

### **Required for basic functionality:**
1. ✅ **Anthropic API Key** - For AI agent (required)
2. ✅ **Redis URL** - Use Upstash free tier (required)

### **Can be added later:**
3. ⏳ **Sanity** - Can use hardcoded policies initially
4. ⏳ **Skyflow** - Can use mock tokenization initially

---

## 🧪 Verify Your Setup

After filling in your `.env` file, run:

```bash
# Test that environment variables are loaded
node -e "require('dotenv').config(); console.log('Anthropic:', process.env.ANTHROPIC_API_KEY ? '✅' : '❌'); console.log('Redis:', process.env.REDIS_URL ? '✅' : '❌');"
```

Or create a simple test:

```bash
# Create test file
cat > test-env.js << 'EOF'
require('dotenv').config();

console.log('🔍 Environment Variables Check:\n');
console.log('Anthropic:', process.env.ANTHROPIC_API_KEY ? '✅ Set' : '❌ Missing');
console.log('Redis:', process.env.REDIS_URL ? '✅ Set' : '❌ Missing');
console.log('Sanity Project:', process.env.SANITY_PROJECT_ID ? '✅ Set' : '❌ Missing');
console.log('Sanity Dataset:', process.env.SANITY_DATASET ? '✅ Set' : '❌ Missing');
console.log('Skyflow Vault:', process.env.SKYFLOW_VAULT_ID ? '✅ Set' : '❌ Missing');
EOF

# Run test
node test-env.js
```

---

## 🔒 Security Notes

1. **Never commit `.env` to git** - It's already in `.gitignore`
2. **Keep your API keys secret** - Don't share them
3. **Rotate keys regularly** - Especially if exposed
4. **Use different keys** - For development vs production

---

## 🆘 Troubleshooting

### "Cannot find module 'dotenv'"
```bash
npm install dotenv
```

### "Redis connection failed"
- Check if Redis is running: `redis-cli ping` (should return "PONG")
- Or verify your Upstash URL is correct

### "Anthropic API error"
- Verify your API key is correct
- Check you have credits in your Anthropic account

---

## 📚 Additional Resources

- [Anthropic API Docs](https://docs.anthropic.com)
- [Upstash Redis Docs](https://docs.upstash.com/redis)
- [Sanity Docs](https://www.sanity.io/docs)
- [Skyflow Docs](https://docs.skyflow.com)

---

**Next Step:** Once you've filled in at least Anthropic and Redis, you're ready to start development! 🎉

Run: `npm run dev` and open http://localhost:3000
