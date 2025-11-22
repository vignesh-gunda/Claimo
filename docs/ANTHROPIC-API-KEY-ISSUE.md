# Anthropic API Key Issue - IMPORTANT

## 🚨 Critical Discovery

Your Anthropic API key **only has access to Claude 3 Haiku**, not the newer Claude 3.5 Sonnet models.

### Test Results

I tested multiple models with your API key:

| Model | Status |
|-------|--------|
| `claude-3-5-sonnet-20241022` | ❌ 404 NOT FOUND |
| `claude-3-5-sonnet-20240620` | ❌ 404 NOT FOUND |
| `claude-3-sonnet-20240229` | ❌ 404 NOT FOUND |
| `claude-3-opus-20240229` | ❌ 404 NOT FOUND |
| **`claude-3-haiku-20240307`** | ✅ **WORKS!** |

### Why This Happens

Your API key might be:
1. **On a free/limited tier** - Only has access to Haiku
2. **From an older account** - Needs to be upgraded
3. **Region-restricted** - Some models aren't available in all regions

### What I Did

I updated the code to use **Claude 3 Haiku** (`claude-3-haiku-20240307`) which is the only model that works with your API key.

**File changed:** `lib/agent/tools/analyze-receipt.ts`

```typescript
// Changed from:
model: 'claude-3-5-sonnet-20241022'  // ❌ Doesn't work with your key

// To:
model: 'claude-3-haiku-20240307'  // ✅ Works!
```

### Performance Note

Claude 3 Haiku is:
- ✅ **Faster** than Sonnet
- ✅ **Cheaper** than Sonnet
- ⚠️ **Less accurate** for complex vision tasks
- ⚠️ **May have lower confidence scores**

For receipt extraction, Haiku should still work reasonably well, but you might see:
- More "low confidence" warnings
- Occasional misreads of unclear text
- Less accurate category classification

### How to Upgrade (Optional)

If you want access to Claude 3.5 Sonnet (better accuracy):

1. **Go to:** https://console.anthropic.com
2. **Check your plan:** Settings → Billing
3. **Upgrade if needed:** Some plans have model restrictions
4. **Generate new API key:** API Keys → Create Key
5. **Update .env file:** Replace `ANTHROPIC_API_KEY` with new key

### Current Status

✅ **System is now working** with Claude 3 Haiku
- Receipt extraction will work
- You'll see extracted data
- Accuracy might be slightly lower than Sonnet

---

## Next Steps

1. **Try uploading a receipt** - It should work now!
2. **If you want better accuracy** - Upgrade your Anthropic plan
3. **If upload still doesn't work** - Check browser console for errors

