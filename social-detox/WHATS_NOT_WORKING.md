# What's Not Working & How to Fix It

## Summary

Your Social Detox extension is **built correctly** and the code is working fine. The AI-powered features (YouTube lie detection, entertainment blocking, OTP verification) need **configuration** to work.

Think of it like buying a phone - the hardware works, but you need to set up your accounts before using all features.

## What's Working (No Setup Needed)

✅ **Basic website blocking** - Add sites to blocklist and they get blocked
✅ **Angry cat overlay** - Shows when you visit blocked sites
✅ **Time-based scheduling** - Block only during certain hours
✅ **Analytics** - Track your blocking stats
✅ **Adult content blocker** - Built-in list of adult sites

## What Needs Setup

### 1. YouTube Lie Detection ⚠️ **NOT CONFIGURED**

**What it does:**
- Asks you what you want to watch before letting you in
- Detects if you're watching entertainment vs educational content
- Blocks you if you lied (said "study" but watching music videos)
- Auto-blocks YouTube Shorts (always entertainment)

**Why it's not working:**
- Requires a **Gemini API key** from Google
- The API analyzes video titles to determine if they're educational or entertainment

**How to fix:**
1. Get a FREE API key: https://aistudio.google.com/app/apikey
2. Open extension popup → Settings tab
3. Paste API key → Click "Save"
4. Done! YouTube lie detection now works

**Cost:** FREE (Google gives you generous free quota)

### 2. OTP Verification ⚠️ **NOT CONFIGURED**

**What it does:**
- In the 4-step disable challenge, step 4 sends you an email with a code
- Extra security layer - you need to check your email to disable blocking
- Makes it harder to impulsively disable protection

**Why it's not working:**
- Requires **EmailJS** account and configuration
- Needs your Gmail address registered

**How to fix:**
1. Create FREE EmailJS account: https://www.emailjs.com/
2. Set up email service (connect your Gmail)
3. Create email template with OTP code
4. Get your Service ID, Template ID, and Public Key
5. Add them in extension Settings
6. Register your Gmail address

**Cost:** FREE (EmailJS free tier: 200 emails/month)

## Quick Diagnostic

**Open this file in Chrome to check your setup:**
```
file:///D:/pushy/social-detox/check-extension-status.html
```

This diagnostic tool will tell you exactly what's configured and what's missing.

## Step-by-Step Setup

See **`SETUP_GUIDE.md`** for detailed instructions with screenshots.

## Testing After Setup

### Test YouTube Lie Detection:
1. Visit YouTube (add to blocklist first)
2. Cat asks: "What do you want to watch?"
3. Say: "Python programming tutorial"
4. Click "Let me in"
5. Try watching a music video or vlog
6. **Expected:** Cat blocks you with "You lied!" message

### Test OTP:
1. Try to disable the master toggle
2. Complete steps 1-3 (reason, math, breathing)
3. Step 4 should send you an email
4. **Expected:** Email arrives with 6-digit code
5. Enter code to disable blocking

## What If I Don't Want to Set These Up?

**That's totally fine!** The extension works great without them:

**Without Gemini API:**
- You can still block YouTube entirely
- Basic blocking works for all sites
- You just won't get smart entertainment detection

**Without EmailJS:**
- The 4-step challenge still works
- You just skip the OTP step (goes straight to step 3)
- Still has reason, math, and breathing steps

## Common Mistakes

### Mistake 1: "I added YouTube to blocklist but videos aren't blocked"
**Fix:** The lie detection only works WITH the API key. Without it, YouTube works like any other site - blocked entirely or not at all.

### Mistake 2: "OTP emails never arrive"
**Fix:** Check these:
1. EmailJS configured? (Service ID, Template ID, Public Key)
2. Gmail registered in Settings?
3. Check spam folder
4. Template uses correct variables: `{{otp_code}}`, `{{to_email}}`

### Mistake 3: "Extension isn't blocking anything"
**Fix:**
1. Master toggle ON? (green in popup)
2. Sites in blocklist?
3. Schedule disabled or current time within active hours?
4. Page refreshed after adding to blocklist?

## Still Having Issues?

1. **Check browser console:**
   - Visit a blocked site
   - Press F12 → Console tab
   - Look for red errors
   - Send me the errors

2. **Rebuild extension:**
   ```bash
   cd social-detox
   npm run build
   ```

3. **Reload extension:**
   - Go to `chrome://extensions/`
   - Find Social Detox
   - Click reload icon

4. **Test with diagnostic:**
   - Open `check-extension-status.html`
   - See what's red/yellow
   - Fix those items

## The Extension IS Working!

The core blocking functionality works perfectly. You just need to:
- **Add sites to blocklist** (youtube.com, facebook.com, etc.)
- **Keep master toggle ON**
- **Refresh pages after adding to blocklist**

The AI features are *optional bonuses* that need setup.

## Next Steps

1. ✅ Rebuild if needed: `npm run build`
2. ✅ Open diagnostic: `check-extension-status.html`
3. ✅ Fix any red/yellow items
4. ✅ Follow `SETUP_GUIDE.md` for API key and EmailJS
5. ✅ Test YouTube lie detection
6. ✅ Enjoy focus! 🐱

---

**TL;DR:** Extension works, but YouTube lie detection needs Gemini API key ($0) and OTP needs EmailJS setup ($0). See `SETUP_GUIDE.md` for 5-minute setup guide.
