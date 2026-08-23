# Quick Fix Checklist ✅

## Your Extension Status

✅ **Extension code:** Working perfectly
✅ **Build:** Successful  
⚠️ **AI Features:** Need configuration

## What to Do Right Now

### Step 1: Rebuild & Reload (1 minute)
```bash
cd social-detox
npm run build
```

Then in Chrome:
- Go to `chrome://extensions/`
- Find "Social Detox"
- Click the reload icon 🔄

### Step 2: Check Status (2 minutes)
Open this file in Chrome:
```
file:///D:/pushy/social-detox/check-extension-status.html
```

It will show you exactly what's configured and what's missing.

### Step 3: Configure Features (5-10 minutes)

#### For YouTube Lie Detection:
1. Visit: https://aistudio.google.com/app/apikey
2. Click "Create API key"
3. Copy the key
4. Open extension popup → Settings tab
5. Paste in "Gemini API Key" field
6. Click "Save"
7. ✅ Done!

#### For OTP Protection:
1. Visit: https://www.emailjs.com/
2. Sign up (free)
3. Add email service (Gmail)
4. Create template (see SETUP_GUIDE.md for template)
5. Get Service ID, Template ID, Public Key
6. Open extension popup → Settings tab
7. Fill in the three fields
8. Click "Save Configuration"
9. Register your Gmail
10. ✅ Done!

### Step 4: Test It (2 minutes)

#### Test Basic Blocking:
1. Open extension popup
2. Add "youtube.com" to blocklist
3. Visit YouTube
4. **Expected:** Angry cat blocks you

#### Test YouTube Lie Detection (if API key added):
1. Visit YouTube
2. Cat asks what you want to watch
3. Say "Python tutorial"
4. Try watching a music video
5. **Expected:** Cat catches your lie!

#### Test OTP (if EmailJS configured):
1. Try to disable master toggle
2. Complete challenge steps 1-3
3. Check your email for code
4. **Expected:** Email arrives with 6-digit code

## If Something's Still Not Working

### Problem: "YouTube videos aren't being blocked"
**Solution:** 
- Add Gemini API key (see Step 3 above)
- OR block YouTube entirely (add youtube.com to blocklist)

### Problem: "No OTP email received"
**Solution:**
- Check spam folder
- Verify EmailJS configuration in Settings
- Make sure template uses `{{otp_code}}` variable
- Check browser console (F12) for errors

### Problem: "Extension isn't blocking any sites"
**Solution:**
1. Check master toggle is ON (green)
2. Make sure sites are in blocklist
3. Refresh the page after adding to blocklist
4. Check schedule isn't limiting blocking times

### Problem: "Extension won't load in Chrome"
**Solution:**
1. Make sure you ran `npm run build`
2. Load the `dist` folder, not the root folder
3. Enable Developer mode in chrome://extensions/

## Still Stuck?

1. **Read the guides:**
   - `SETUP_GUIDE.md` - Detailed setup instructions
   - `WHATS_NOT_WORKING.md` - Common issues explained

2. **Check browser console:**
   - Visit a blocked site
   - Press F12
   - Look for red errors in Console tab
   - Send me those errors

3. **Run diagnostic:**
   - Open `check-extension-status.html`
   - Take a screenshot
   - Send it to me

## Summary

Your extension IS working! The code is fine. You just need to:

1. ✅ **Add sites to blocklist** (in popup)
2. ✅ **Keep master toggle ON**
3. ⚙️ **Add Gemini API key** (for YouTube lie detection)
4. ⚙️ **Configure EmailJS** (for OTP protection)

Steps 3 & 4 are optional but unlock the cool AI features!

---

**Total time to get fully working:** 10-15 minutes

**Cost:** $0 (everything is free!)

**Difficulty:** Easy - just copy/paste some keys 🔑
