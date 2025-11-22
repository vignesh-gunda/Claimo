# Sanity Quick Start - 2 Minute Setup

## 🚀 Fastest Way: Use the Script

### Step 1: Get API Token (30 seconds)

In your Sanity console:

1. Click **"API"** (top menu)
2. Click **"Tokens"** (left sidebar)
3. Click **"Add API token"** button
4. Fill in:
   - **Token name:** `Claimo Backend`
   - **Permissions:** Select **"Editor"**
5. Click **"Add token"**
6. **COPY THE TOKEN** (you won't see it again!)

### Step 2: Add to .env (10 seconds)

Open your `.env` file and add this line:

```bash
SANITY_TOKEN=skxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

(Replace with your actual token)

### Step 3: Run Script (30 seconds)

In your terminal:

```bash
node scripts/create-sample-policies.js
```

You should see:

```
🚀 Creating sample expense policies in Sanity CMS...

✅ Created: Engineering / Meals & Entertainment (Limit: $100)
✅ Created: Engineering / Travel (Limit: $500)
✅ Created: Engineering / Office Supplies (Limit: $200)
✅ Created: Engineering / Personal Care (Limit: $50)
✅ Created: Engineering / Other (Limit: $100)
✅ Created: All / Meals & Entertainment (Limit: $75)
✅ Created: All / Travel (Limit: $400)
✅ Created: All / Office Supplies (Limit: $150)
✅ Created: All / Personal Care (Limit: $40)
✅ Created: All / Other (Limit: $75)

🎉 Successfully created 10 expense policies!
```

### Step 4: Verify (10 seconds)

Go back to Sanity console:
- Click **"Datasets"**
- Should show **"10 documents"** instead of "0 documents"

**Done!** 🎉

---

## ⚠️ Important Note

**You don't actually need to do this!**

The app now has **default policies built-in** as a fallback. It will work fine without Sanity setup.

Setting up Sanity is only needed if you want to:
- Customize policy limits
- Add different departments
- Change auto-approve thresholds
- Manage policies through a CMS

---

## 🧪 Test Without Sanity Setup

Just refresh your browser and upload a receipt - it should work with the default policies!

Default limits:
- Meals: $100 (auto-approve $75)
- Travel: $500 (auto-approve $300)
- Office: $200 (auto-approve $150)
- Personal: $50 (auto-approve $30)
- Other: $100 (auto-approve $50)

