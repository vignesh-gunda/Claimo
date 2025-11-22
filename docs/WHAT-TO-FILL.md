# 🔑 What You Need to Fill in .env

I've created a `.env` file for you! Here's what you need to fill in:

---

## ✅ Created Files

1. **`.env`** - Your environment variables file (fill this in!)
2. **`ENV-SETUP-INSTRUCTIONS.md`** - Detailed setup guide
3. **`test-env.js`** - Script to verify your setup

---

## 🎯 Priority Order

### **MUST HAVE (to run the app):**

#### 1. Anthropic API Key ⭐ REQUIRED
```env
ANTHROPIC_API_KEY=sk-ant-xxxxx
```

**Where to get it:**
- Go to: https://console.anthropic.com
- Sign up → API Keys → Create Key
- Copy the key (starts with `sk-ant-`)

**Cost:** ~$3 per 1M tokens (pay-as-you-go)

---

#### 2. Redis URL ⭐ REQUIRED
```env
REDIS_URL=redis://localhost:6379
```

**Option A - Local Redis (if installed):**
```bash
brew install redis  # macOS
brew services start redis
```
Keep: `REDIS_URL=redis://localhost:6379`

**Option B - Upstash (Recommended - No installation):**
- Go to: https://upstash.com
- Create account → Create Database
- Copy the Redis URL
- Replace with: `REDIS_URL=rediss://default:xxxxx@us1-xxxxx.upstash.io:6379`

**Cost:** Free tier (10k commands/day)

---

### **NICE TO HAVE (can add later):**

#### 3. Sanity CMS (Optional for now)
```env
SANITY_PROJECT_ID=your-project-id
SANITY_DATASET=production
```

**Where to get it:**
- Go to: https://sanity.io
- Create Project → Settings → API
- Copy Project ID and Dataset

**Can skip for now:** Use hardcoded policies initially

---

#### 4. Skyflow (Optional for now)
```env
SKYFLOW_VAULT_ID=your-vault-id
SKYFLOW_VAULT_URL=https://xxxxx.vault.skyflowapis.com
SKYFLOW_API_KEY=your-api-key
```

**Where to get it:**
- Go to: https://skyflow.com
- Create Vault → Settings → API Credentials

**Can skip for now:** Use mock tokenization initially

---

## 🚀 Quick Start (Minimal Setup)

**To get started immediately, you only need:**

1. ✅ **Anthropic API Key** - Get from https://console.anthropic.com
2. ✅ **Redis URL** - Use Upstash (https://upstash.com) or local Redis

That's it! You can add Sanity and Skyflow later.

---

## 🧪 Test Your Setup

After filling in the values, run:

```bash
node test-env.js
```

This will check if everything is configured correctly.

---

## 📝 Step-by-Step Example

Here's what your `.env` should look like after filling it in:

```env
# 1. ANTHROPIC (REQUIRED)
ANTHROPIC_API_KEY=sk-ant-api03-abc123xyz...

# 2. REDIS (REQUIRED)
REDIS_URL=rediss://default:abc123@us1-example.upstash.io:6379

# 3. SANITY (Optional - can add later)
SANITY_PROJECT_ID=abc123xyz
SANITY_DATASET=production

# 4. SKYFLOW (Optional - can add later)
SKYFLOW_VAULT_ID=vault123
SKYFLOW_VAULT_URL=https://example.vault.skyflowapis.com
SKYFLOW_API_KEY=key123
```

---

## ⚡ After Setup

Once you've filled in at least Anthropic and Redis:

```bash
# 1. Test your environment
node test-env.js

# 2. Start the dev server
npm run dev

# 3. Open in browser
open http://localhost:3000
```

---

## 🆘 Need Help?

- **Detailed instructions:** See `ENV-SETUP-INSTRUCTIONS.md`
- **Test your setup:** Run `node test-env.js`
- **Verify dependencies:** Run `node verify-setup.js`

---

## 🔒 Security Reminder

- ✅ `.env` is already in `.gitignore` (won't be committed)
- ❌ Never share your API keys
- ❌ Never commit `.env` to git
- ✅ Use different keys for dev/production

---

**Current Status:** `.env` file created, waiting for you to fill in the API keys! 🎯
