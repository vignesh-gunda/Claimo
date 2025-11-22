# 🔐 Skyflow Service Account Setup Guide

Your Skyflow vault details have been added to `.env`! Now you need to create a **Service Account** to get the API credentials.

---

## ✅ Already Configured in .env:

```env
SKYFLOW_VAULT_ID=c4b1c67fb2bc45998692d2df14dd5279
SKYFLOW_VAULT_URL=https://va37da9658141.vault.skyflowapis-preview.com
SKYFLOW_VAULT_NAME=Detect26235
SKYFLOW_ACCOUNT_ID=u8174dd3215e4383b2458f1dd93583fad
SKYFLOW_WORKSPACE_ID=d214764a8c44410592f9ff522adb4c82e
```

---

## 🔑 What You Still Need: Service Account Credentials

To actually use the Skyflow API, you need to create a **Service Account** which will give you:
- `SKYFLOW_CLIENT_ID`
- `SKYFLOW_CLIENT_SECRET`
- `SKYFLOW_KEY_ID`

---

## 📝 Step-by-Step: Create Service Account

### **1. Go to Service Accounts**
In your Skyflow dashboard:
- Look for **"Service Accounts"** in the left sidebar
- Or go to **Settings → Service Accounts**

### **2. Create New Service Account**
- Click **"Create Service Account"** button
- Give it a name: `claimo-backend` or `expense-agent`
- Select your vault: **Detect26235**

### **3. Set Permissions**
You'll need these permissions:
- ✅ **Read** - To retrieve tokenized data
- ✅ **Write** - To vault PII data
- ✅ **Tokenize** - To create tokens

### **4. Download Credentials**
- After creating, you'll get a **Download** button
- Download the JSON file (it will look like `credentials-xxxxx.json`)
- **IMPORTANT:** Save this file securely - you can't download it again!

### **5. The JSON file will contain:**
```json
{
  "clientID": "your-client-id-here",
  "clientSecret": "your-client-secret-here",
  "keyID": "your-key-id-here",
  "tokenURI": "https://manage.skyflowapis.com/v1/auth/sa/oauth/token",
  "privateKey": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
}
```

---

## 🔧 Two Ways to Configure:

### **Option A: Individual Environment Variables (Simple)**

Copy the values from the JSON file to your `.env`:

```env
SKYFLOW_CLIENT_ID=your-client-id-from-json
SKYFLOW_CLIENT_SECRET=your-client-secret-from-json
SKYFLOW_KEY_ID=your-key-id-from-json
```

### **Option B: Use Credentials File (Recommended)**

1. Save the downloaded JSON file as `skyflow-credentials.json` in your project root
2. Make sure it's in `.gitignore` (already added)
3. Update `.env`:
   ```env
   SKYFLOW_CREDENTIALS_PATH=./skyflow-credentials.json
   ```

---

## 🧪 Test Your Skyflow Connection

After adding the credentials, create a test file:

```javascript
// test-skyflow.js
require('dotenv').config();
const Skyflow = require('skyflow-node');

async function testSkyflow() {
  try {
    console.log('🔍 Testing Skyflow connection...\n');
    
    // Check if credentials are set
    console.log('Vault ID:', process.env.SKYFLOW_VAULT_ID ? '✅' : '❌');
    console.log('Vault URL:', process.env.SKYFLOW_VAULT_URL ? '✅' : '❌');
    console.log('Client ID:', process.env.SKYFLOW_CLIENT_ID ? '✅' : '❌');
    console.log('Client Secret:', process.env.SKYFLOW_CLIENT_SECRET ? '✅' : '❌');
    
    if (!process.env.SKYFLOW_CLIENT_ID) {
      console.log('\n⚠️  Service Account credentials not set yet');
      console.log('See SKYFLOW-SERVICE-ACCOUNT-GUIDE.md for instructions');
      return;
    }
    
    // Initialize Skyflow client
    const skyflowClient = Skyflow.init({
      vaultID: process.env.SKYFLOW_VAULT_ID,
      vaultURL: process.env.SKYFLOW_VAULT_URL,
      getBearerToken: async () => {
        // Token generation logic here
        return 'token';
      }
    });
    
    console.log('\n✅ Skyflow client initialized successfully!');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
}

testSkyflow();
```

Run it:
```bash
node test-skyflow.js
```

---

## 🎯 Quick Summary

**What's Done:**
- ✅ Vault ID, URL, and metadata added to `.env`

**What You Need to Do:**
1. Go to Skyflow Dashboard → Service Accounts
2. Create a new Service Account for Detect26235 vault
3. Download the credentials JSON
4. Either:
   - Copy values to `.env` (Option A), OR
   - Save JSON file as `skyflow-credentials.json` (Option B)

**Then:**
- Run `node test-env.js` to verify all credentials
- Start developing!

---

## 🆘 Troubleshooting

**Can't find Service Accounts?**
- Try looking under Settings → API → Service Accounts
- Or check the main navigation menu

**Don't have permission to create Service Account?**
- You might need admin access to your Skyflow workspace
- Contact your Skyflow workspace admin

**Lost the credentials file?**
- You'll need to create a new Service Account
- Delete the old one and create a new one

---

## 🔒 Security Notes

- ✅ `skyflow-credentials.json` is already in `.gitignore`
- ❌ Never commit credentials to git
- ❌ Never share your Service Account credentials
- ✅ Use different Service Accounts for dev/production

---

**Next Step:** Create your Service Account and add the credentials! 🚀
