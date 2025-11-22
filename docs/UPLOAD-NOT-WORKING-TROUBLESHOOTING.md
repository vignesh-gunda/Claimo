# Upload Not Working - Troubleshooting Guide

## Issue: File Not Uploading, No Loading Bar

If you're not seeing the upload progress bar or the file isn't uploading at all, try these steps:

### Step 1: Hard Refresh the Browser

The page might be cached with old code.

**Windows/Linux:**
```
Ctrl + Shift + R
```

**Mac:**
```
Cmd + Shift + R
```

Or:
1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

---

### Step 2: Check Browser Console

1. Press **F12** to open DevTools
2. Click the **Console** tab
3. Try uploading a file
4. Look for any **red error messages**

Common errors:
- `Failed to fetch` - Server not running
- `CORS error` - Browser security issue
- `TypeError` - JavaScript error in code

**Screenshot the errors** and share them if you see any.

---

### Step 3: Verify Server is Running

Check your terminal where you ran `npm run dev`:

Should see:
```
✓ Ready in 1055ms
- Local:        http://localhost:3002
```

If not running:
```bash
npm run dev
```

---

### Step 4: Test Upload API Directly

Open a new terminal and test the upload endpoint:

```bash
# Create a test image
echo "test" > test.txt

# Test upload
curl -X POST http://localhost:3002/api/expenses/upload \
  -F "image=@test.txt" \
  -F "userId=test-123" \
  -F "department=Engineering"
```

Should return JSON with `expenseId` and `redisKey`.

---

### Step 5: Check Network Tab

1. Open DevTools (F12)
2. Click **Network** tab
3. Try uploading a file
4. Look for `/api/expenses/upload` request

Check:
- **Status Code:** Should be 201 (success) or 4xx/5xx (error)
- **Response:** Click on the request to see response data
- **Timing:** See if request is even being sent

---

### Step 6: Verify File Input Works

Try this in browser console (F12 → Console):

```javascript
// Check if file input exists
document.getElementById('file-upload')

// Should return: <input id="file-upload" ...>
```

If it returns `null`, the component isn't rendering.

---

### Step 7: Check for JavaScript Errors

Look in Console tab for errors like:
- `Uncaught TypeError`
- `Cannot read property`
- `undefined is not a function`

These indicate code errors preventing the upload.

---

### Step 8: Try Different Browser

Sometimes browser extensions or settings block uploads.

Try:
- Chrome (Incognito mode)
- Firefox (Private window)
- Safari

---

### Step 9: Check File Size

Make sure your test file is:
- **Under 10MB**
- **JPG, PNG, or PDF format**

Try with a small test image first.

---

### Step 10: Restart Everything

Sometimes a clean restart fixes issues:

```bash
# Stop the dev server (Ctrl+C)

# Clear Next.js cache
rm -rf .next

# Restart
npm run dev
```

Then hard refresh browser (Ctrl+Shift+R).

---

## Still Not Working?

If none of these work, please share:

1. **Browser console errors** (screenshot)
2. **Network tab** (screenshot of failed request)
3. **Terminal output** (any errors from server)
4. **Browser and version** (e.g., Chrome 120)

This will help diagnose the exact issue!

---

## Quick Test

Try this minimal test:

1. Open http://localhost:3002
2. Open Console (F12)
3. Type: `console.log('test')`
4. Should see: `test`

If that doesn't work, the page isn't loading at all.

