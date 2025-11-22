# 🔧 Claimo Utility Scripts

This folder contains utility scripts for testing, verification, and development.

---

## 🧪 Testing & Verification Scripts

### **verify-setup.js**
Verifies all dependencies are installed correctly.

```bash
node scripts/verify-setup.js
```

**Checks:**
- ✅ Anthropic SDK
- ✅ Redis Client
- ✅ Sanity Client
- ✅ Skyflow SDK
- ✅ Next.js, React, TypeScript
- ✅ fast-check (testing library)

---

### **test-env.js**
Tests that all environment variables are set correctly.

```bash
node scripts/test-env.js
```

**Checks:**
- ✅ Anthropic API Key
- ✅ Redis URL
- ✅ Sanity Project ID & Dataset
- ✅ Skyflow Vault credentials

---

### **test-skyflow-connection.js**
Tests Skyflow vault connection and credentials.

```bash
node scripts/test-skyflow-connection.js
```

**Checks:**
- ✅ Vault ID, URL, and metadata
- ✅ Service account credentials
- ✅ Credentials file validity
- ✅ JWT authentication setup

---

### **test-sanity-connection.js**
Tests Sanity CMS connection.

```bash
node scripts/test-sanity-connection.js
```

**Checks:**
- ✅ Project ID validity
- ✅ Dataset accessibility
- ✅ API connection

---

## 🚀 Development Scripts

### **setup-local-consoles.sh**
Sets up local development consoles (Redis Commander, Sanity Studio).

```bash
bash scripts/setup-local-consoles.sh
```

**Installs:**
- Redis Commander (GUI for Redis)
- Sanity CLI (for Sanity Studio)

---

## 📜 Legacy Scripts

### **backend-agent-all-sponsors.js**
Original proof-of-concept agent implementation with all 4 sponsors.

**Note:** This is a reference implementation. The actual project uses TypeScript and Next.js structure.

---

## 🎯 Quick Commands

### **Run All Tests:**
```bash
# Test dependencies
node scripts/verify-setup.js

# Test environment
node scripts/test-env.js

# Test Skyflow
node scripts/test-skyflow-connection.js

# Test Sanity
node scripts/test-sanity-connection.js
```

### **One-Line Health Check:**
```bash
node scripts/verify-setup.js && node scripts/test-env.js && echo "✅ All systems ready!"
```

---

## 📊 Expected Output

### **All Green (✅):**
```
✅ All dependencies installed correctly!
✅ All required environment variables are set!
✅ Skyflow is fully configured and ready to use!
✅ Sanity CMS is ready to use!
```

### **Issues Found (❌):**
The scripts will show specific errors and suggest fixes.

---

## 🔧 Adding New Scripts

When adding new utility scripts:

1. **Create the script** in this folder
2. **Add documentation** to this README
3. **Make it executable** (if shell script): `chmod +x script-name.sh`
4. **Test it** before committing

---

## 📚 Related Documentation

- [Setup Guide](../docs/SETUP-COMPLETE.md)
- [Environment Setup](../docs/ENV-SETUP-INSTRUCTIONS.md)
- [Console URLs](../docs/CONSOLE-URLS.md)

---

**Need help?** Run the verification scripts to diagnose issues!
