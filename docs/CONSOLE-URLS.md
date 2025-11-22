# 🌐 Service Console URLs & Local Tools

## 📊 Quick Reference

| Service | Local Console | Cloud Console | Port |
|---------|---------------|---------------|------|
| **Claimo App** | ✅ Yes | ❌ No | 3000 |
| **Sanity Studio** | ✅ Yes | ✅ Yes | 3333 |
| **Redis** | ✅ Yes (tools) | ✅ Yes (Upstash) | 8081 |
| **Skyflow** | ❌ No | ✅ Yes | - |
| **Anthropic** | ❌ No | ✅ Yes | - |

---

## 1️⃣ Claimo App (Your Application)

### **Local Development:**
```bash
npm run dev
```
**URL:** http://localhost:3000

---

## 2️⃣ Sanity Studio (CMS)

### **Cloud Console (Always Available):**
**URL:** https://www.sanity.io/manage
- Manage projects and datasets
- View data with Vision query tool
- Configure API settings

### **Local Studio (Recommended):**

#### **Option A: Embedded in Your Project**
```bash
# Install Sanity CLI
npm install -g @sanity/cli

# Initialize Sanity Studio
npx sanity init --project i6pqxszy --dataset production

# This creates a sanity-studio folder
cd sanity-studio
npm install
npm run dev
```
**URL:** http://localhost:3333

#### **Option B: Separate Studio Project**
```bash
# Create a new directory
mkdir ../claimo-sanity-studio
cd ../claimo-sanity-studio

# Initialize
npx sanity init
# Choose: Use existing project
# Select: i6pqxszy
# Dataset: production

npm run dev
```
**URL:** http://localhost:3333

---

## 3️⃣ Redis

### **Cloud Console (If using Upstash):**
**URL:** https://console.upstash.com
- View keys and values
- Monitor usage
- Manage databases

### **Local Tools:**

#### **Option A: Redis CLI (Built-in)**
```bash
# Connect to local Redis
redis-cli

# Common commands:
KEYS *              # List all keys
GET key_name        # Get value
SCAN 0              # Scan keys
FLUSHALL            # Clear all (careful!)
INFO                # Server info
```

#### **Option B: RedisInsight (GUI - Recommended)**
1. Download: https://redis.io/insight/
2. Install and open
3. Add connection:
   - Host: localhost
   - Port: 6379
4. Browse data visually

**URL:** http://localhost:8001

#### **Option C: Redis Commander (npm)**
```bash
# Install globally
npm install -g redis-commander

# Run
redis-commander

# Or with custom port
redis-commander --port 8081
```
**URL:** http://localhost:8081

---

## 4️⃣ Skyflow (PII Vault)

### **Cloud Console (Only Option):**
**URL:** https://www.skyflow.com

**Your Workspace:**
- Vault: Detect26235
- URL: https://manage.skyflowapis-preview.com

**What you can do:**
- View vaulted data (with proper permissions)
- Manage service accounts
- Configure vault schemas
- Monitor API usage
- Set up data policies

**Note:** No local console available - Skyflow is cloud-only for security.

---

## 5️⃣ Anthropic (AI Agent)

### **Cloud Console (Only Option):**
**URL:** https://console.anthropic.com

**What you can do:**
- View API usage and costs
- Manage API keys
- Test prompts in Workbench
- View documentation
- Check rate limits

**Note:** No local console - API access only.

---

## 🚀 Quick Start Commands

### **Start Everything:**
```bash
# Terminal 1: Your Claimo app
npm run dev

# Terminal 2: Sanity Studio (if set up)
cd sanity-studio && npm run dev

# Terminal 3: Redis Commander (optional)
redis-commander --port 8081
```

### **Access URLs:**
- **Claimo App:** http://localhost:3000
- **Sanity Studio:** http://localhost:3333
- **Redis Commander:** http://localhost:8081

---

## 🔧 Setup Redis Commander (Quick)

```bash
# Install
npm install -g redis-commander

# Run
redis-commander --redis-host localhost --redis-port 6379

# Open browser
open http://localhost:8081
```

---

## 🎨 Setup Sanity Studio (Quick)

```bash
# In your project root
npx sanity init

# Follow prompts:
# - Use existing project: i6pqxszy
# - Dataset: production
# - Output path: ./sanity-studio

# Start studio
cd sanity-studio
npm install
npm run dev

# Open browser
open http://localhost:3333
```

---

## 📊 All URLs Summary

### **Local (Development):**
```
http://localhost:3000  → Claimo App
http://localhost:3333  → Sanity Studio (if set up)
http://localhost:8081  → Redis Commander (if installed)
```

### **Cloud (Production):**
```
https://www.sanity.io/manage              → Sanity Dashboard
https://console.upstash.com               → Redis (Upstash)
https://www.skyflow.com                   → Skyflow Dashboard
https://console.anthropic.com             → Anthropic Console
```

---

## 💡 Recommendations

### **For Development:**
1. ✅ **Set up Sanity Studio locally** - Makes policy management easier
2. ✅ **Install Redis Commander** - Visual interface for debugging
3. ✅ **Keep cloud consoles bookmarked** - For monitoring and config

### **For Production:**
1. Use cloud consoles for monitoring
2. Set up proper logging and alerts
3. Use Sanity's hosted studio for team access

---

## 🆘 Troubleshooting

### **Port Already in Use:**
```bash
# Find process using port
lsof -ti:3000 | xargs kill  # Claimo app
lsof -ti:3333 | xargs kill  # Sanity Studio
lsof -ti:8081 | xargs kill  # Redis Commander
```

### **Can't Access Sanity Studio:**
- Check if you ran `npm run dev` in the sanity-studio folder
- Verify project ID and dataset in sanity.config.ts
- Check firewall settings

### **Redis Commander Not Working:**
- Verify Redis is running: `redis-cli ping`
- Check Redis URL in .env
- Try different port: `redis-commander --port 8082`

---

**Next Step:** Would you like me to help you set up Sanity Studio locally? 🎯
