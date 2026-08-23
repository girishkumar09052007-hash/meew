# Quick Test Guide - Lie Detection Feature

## 🚀 Quick Start (2 minutes)

### Step 1: Rebuild & Reload
```bash
cd d:\pushy\social-detox
npm run build
```
Then: `chrome://extensions` → Find "Social Detox" → Click **Reload** button

### Step 2: Open Console
- Press `F12` to open DevTools
- Go to **Console** tab
- (Optional) Type `[VIDEO MONITOR]` in the filter box

### Step 3: Test the Flow

1. **Go to YouTube** → Cat overlay should appear
2. **Tell the cat:** "I want to watch a Python tutorial"
3. **Click "Enter Site"** when access is granted
4. **Watch for this log:**
   ```
   [CHATBOT] Saving intention: {stated: "Python tutorial", ...}
   ```
5. **Navigate to an entertainment video** (music video, comedy, gaming)
6. **Watch for these logs:**
   ```
   [VIDEO MONITOR] Video title detected: ...
   [CHATBOT] checkIfLying() called...
   [VIDEO MONITOR] LIE DETECTED! Mounting overlay...
   ```
7. **Expected Result:** 🐱😾 Angry cat overlay appears!

## ✅ Success Indicators

You'll know it's working when you see:
- ✅ `[VIDEO MONITOR] Starting video monitoring...`
- ✅ `[CHATBOT] Saving intention: ...`
- ✅ `[VIDEO MONITOR] Video title detected: ...`
- ✅ `[VIDEO MONITOR] LIE DETECTED! Mounting overlay...`
- ✅ Angry cat overlay with lie message appears

## ❌ If It Doesn't Work

### Quick Checks:
1. **Intention saved?** Run in console:
   ```javascript
   sessionStorage.getItem('social-detox-user-intention')
   ```
   Should return something like: `{"stated":"Python tutorial",...}`

2. **Video monitoring running?** Look for:
   ```
   [VIDEO MONITOR] Starting video monitoring...
   ```

3. **Any errors?** Look for red error messages in console

### Alternative Test Method:
1. Open `test-intention.html` in your browser
2. Click "Save Test Intention"
3. Go to YouTube and watch entertainment video
4. Should trigger lie detection

## 📋 What Was Fixed

**The Bug:** Overlay was hardcoded to show generic message instead of the lie detection message.

**The Fix:** Overlay now uses `config.settings.motivationalMessage` to display custom messages.

## 📁 Helpful Files

- **`BUGFIX_SUMMARY.md`** - Complete technical details
- **`DEBUG_GUIDE.md`** - Full debugging instructions
- **`test-intention.html`** - Standalone testing tool

## 🆘 Still Not Working?

Share these in your report:
1. All console logs (especially `[VIDEO MONITOR]` and `[CHATBOT]`)
2. Result of: `sessionStorage.getItem('social-detox-user-intention')`
3. Any red error messages
4. Which step failed in the test flow

---

**Expected Time:** 2-5 minutes to test
**Confidence:** High - Critical bug fixed + comprehensive logging added
