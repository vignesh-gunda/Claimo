# 🔑 Environment Variables Setup Guide

Complete guide to get all API keys and credentials for Claimo.

---

## 📋 Quick Checklist

- [ ] Anthropic API Key
- [ ] Redis URL
- [ ] Sanity Project ID & Dataset
- [ ] Skyflow Vault ID, URL & API Key
- [ ] Server Port (optional)

**Total Setup Time: ~20 minutes**

---

## 1. 🤖 ANTHROPIC (5 minutes)

### What you need:
- `ANTHROPIC_API_KEY`

### Steps:
1. Go to **https://console.anthropic.com**
2. Sign up or log in
3. Click **"API Keys"** in the left sidebar
4. Click **"Create Key"**
5. Copy the key (starts with `sk-ant-`)
6. Add to `.env`:
   ```env
   ANTHROPIC_API_KEY=sk-ant-xxxxx
   ```

### Free Tier:
- ✅ $5 free credit for new accounts
- ✅ Enough for 100+ receipt analyses

---

## 2. 💾 REDIS (5 minutes)

### What you need:
- `REDIS_URL`

### Option A: Local Redis (Recommended for Development)

**macOS:**
```bash
brew install redis
brew services start redis
```

**Linux:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

**Windows:**
- Download from https://redis.io/download
- Or use WSL with Linux instructions

**Add to `.env`:**
```env
REDIS_URL=redis://localhost:6379
```

### Option B: Redis Cloud (Free Tier)

1. Go to **https://redis.com/try-free/**
2. Sign up for free account
3. Create a new database (Free tier: 30MB)
4. Copy the connection string
5. Add to `.env`:
   ```env
   REDIS_URL=redis://default:password@redis-12345.cloud.redislabs.com:12345
   ```

### Free Tier:
- ✅ 30MB storage (enough for 100+ receipts)
- ✅ No credit card required

---

## 3. 📋 SANITY (5 minutes)

### What you need:
- `SANITY_PROJECT_ID`
- `SANITY_DATASET`

### Steps:
1. Go to **https://sanity.io**
2. Sign up or log in
3. Click **"Create Project"**
4. Name it: `claimo` (or any name)
5. Choose **"Clean project"**
6. Go to **Settings** → **API**
7. Copy your **Project ID**
8. Add to `.env`:
   ```env
   SANITY_PROJECT_ID=abc123xyz
   SANITY_DATASET=production
   ```

### Free Tier:
- ✅ Unlimited API requests
- ✅ 3 users included
- ✅ Perfect for demos

---

## 4. 🔒 SKYFLOW (5 minutes)

### What you need:
- `SKYFLOW_VAULT_ID`
- `SKYFLOW_VAULT_URL`
- `SKYFLOW_API_KEY`

### Steps:
1. Go to **https://skyflow.com**
2. Sign up for free account
3. Click **"Create Vault"**
4. Name it: `claimo-vault`
5. Go to **Vault Settings**
6. Copy:
   - **Vault ID** (e.g., `v1234567890`)
   - **Vault URL** (e.g., `https://xxxxx.vault.skyflowapis.com`)
7. Go to **API Credentials**
8. Create a new API key
9. Copy the **API Key**
10. Add to `.env`:
    ```env
    SKYFLOW_VAULT_ID=v1234567890
    SKYFLOW_VAULT_URL=https://xxxxx.vault.skyflowapis.com
    SKYFLOW_API_KEY=your-api-key-here
    ```

### Free Tier:
- ✅ 10,000 API calls/month
- ✅ Unlimited vaults
- ✅ Perfect for demos

---

## 5. ⚙️ SERVER CONFIGURATION (Optional)

### What you need:
- `PORT` (optional, defaults to 3001)
- `NODE_ENV` (optional, defaults to development)

### Add to `.env`:
```env
PORT=3001
NODE_ENV=development
```

---

## 📝 Complete .env File Template

Create a file named `.env` in your `backend/` directory:

```env
# ============================================
# CLAIMO - Environment Variables
# ============================================

# 1. ANTHROPIC
ANTHROPIC_API_KEY=sk-ant-xxxxx

# 2. REDIS
REDIS_URL=redis://localhost:6379

# 3. SANITY
SANITY_PROJECT_ID=abc123xyz
SANITY_DATASET=production

# 4. SKYFLOW
SKYFLOW_VAULT_ID=v1234567890
SKYFLOW_VAULT_URL=https://xxxxx.vault.skyflowapis.com
SKYFLOW_API_KEY=your-api-key-here

# 5. SERVER
PORT=3001
NODE_ENV=development
```

---

## ✅ Verification Checklist

After setting up all environment variables, verify:

### 1. Check .env file exists:
```bash
cd backend
ls -la .env
```

### 2. Test Anthropic:
```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model":"claude-3-5-sonnet-20241022","max_tokens":10,"messages":[{"role":"user","content":"Hi"}]}'
```

### 3. Test Redis:
```bash
redis-cli ping
# Should return: PONG
```

### 4. Test Sanity:
```bash
# Install Sanity CLI
npm install -g @sanity/cli

# Login
sanity login

# List projects
sanity projects list
```

### 5. Test Skyflow:
- Log into Skyflow dashboard
- Check vault is created
- Verify API key is active

---

## 🚨 Common Issues

### Issue: "ANTHROPIC_API_KEY not found"
**Solution:** Make sure `.env` file is in the `backend/` directory, not the root

### Issue: "Redis connection refused"
**Solution:** 
```bash
# Check if Redis is running
redis-cli ping

# If not, start it:
brew services start redis  # macOS
sudo systemctl start redis  # Linux
```

### Issue: "Sanity project not found"
**Solution:** Double-check your `SANITY_PROJECT_ID` in the Sanity dashboard

### Issue: "Skyflow authentication failed"
**Solution:** Regenerate API key in Skyflow dashboard and update `.env`

---

## 🔒 Security Best Practices

### ✅ DO:
- Keep `.env` file in `.gitignore`
- Use different keys for development and production
- Rotate API keys regularly
- Use environment-specific configurations

### ❌ DON'T:
- Commit `.env` to Git
- Share API keys in public channels
- Use production keys in development
- Hardcode credentials in code

---

## 📦 .gitignore Setup

Make sure your `.gitignore` includes:

```gitignore
# Environment variables
.env
.env.local
.env.*.local

# Dependencies
node_modules/

# Logs
*.log
npm-debug.log*

# OS files
.DS_Store
```

---

## 🎯 Quick Start Commands

After setting up all environment variables:

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Verify environment variables are loaded
node -e "require('dotenv').config(); console.log(process.env.ANTHROPIC_API_KEY ? '✅ Anthropic' : '❌ Anthropic'); console.log(process.env.REDIS_URL ? '✅ Redis' : '❌ Redis'); console.log(process.env.SANITY_PROJECT_ID ? '✅ Sanity' : '❌ Sanity'); console.log(process.env.SKYFLOW_VAULT_ID ? '✅ Skyflow' : '❌ Skyflow');"

# 3. Start Redis (if local)
redis-server

# 4. Start backend server
npm start
```

---

## 💰 Cost Summary (Free Tiers)

| Service | Free Tier | Enough For |
|---------|-----------|------------|
| **Anthropic** | $5 credit | 100+ receipts |
| **Redis** | 30MB (cloud) or unlimited (local) | 100+ receipts |
| **Sanity** | Unlimited API calls | Unlimited |
| **Skyflow** | 10,000 calls/month | 1,000+ receipts |

**Total Cost for Demo: $0** 🎉

---

## 📞 Support Links

- **Anthropic Docs:** https://docs.anthropic.com
- **Redis Docs:** https://redis.io/docs
- **Sanity Docs:** https://www.sanity.io/docs
- **Skyflow Docs:** https://docs.skyflow.com

---

## ✅ Ready to Build!

Once all environment variables are set up:

1. ✅ All 4 services configured
2. ✅ `.env` file created
3. ✅ Dependencies installed
4. ✅ Redis running

**You're ready to start building! 🚀**

```bash
cd backend
npm start
```

Your agent will now be able to:
- 🤖 Analyze receipts with Anthropic Claude Vision
- 💾 Store images in Redis
- 📋 Query policies from Sanity
- 🔒 Vault PII with Skyflow
