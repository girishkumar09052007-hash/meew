# Video Monitoring Debug Guide

## Critical Fix Applied ✅

**Issue Found:** The overlay was hardcoded to always show the initial chatbot message instead of using the custom `motivationalMessage` from settings. This meant the lie detection message was never displayed!

**Fix:** Updated `overlay.ts` to use `config.settings.motivationalMessage` so the angry cat message will now appear when a lie is detected.

## Changes Made

I've added comprehensive debug logging to help diagnose the lie detection feature. The logs are prefixed with `[VIDEO MONITOR]` and `[CHATBOT]` for easy filtering.

## How to Test

### 1. Rebuild and Reload Extension

```bash
npm run build
```

Then:
1. Open Chrome and go to `chrome://extensions`
2. Find "Social Detox" extension
3. Click the **Reload** button (circular arrow icon)

### 2. Open Chrome DevTools Console

1. Go to YouTube (youtube.com)
2. Press `F12` or `Ctrl+Shift+I` to open DevTools
3. Click on the **Console** tab
4. (Optional) Filter logs by typing `[VIDEO MONITOR]` or `[CHATBOT]` in the filter box

### 3. Test the Flow

1. **First, visit a blocked site** (e.g., YouTube) to trigger the chatbot
2. **Tell the cat you want to watch study content**
   - Example: "I want to watch a Python tutorial"
   - The cat should grant you access
3. **Click "Enter Site"** to get access
4. **Watch the console logs** - you should see:
   ```
   [VIDEO MONITOR] Starting video monitoring...
   [VIDEO MONITOR] Current hostname: youtube.com
   [VIDEO MONITOR] YouTube detected, setting up monitoring
   [VIDEO MONITOR] Scheduling waitForTitle in 1 second
   ```
5. **Navigate to an entertainment video** (e.g., a music video, comedy, gaming video)
6. **Watch for these logs**:
   ```
   [VIDEO MONITOR] Video title detected: [title]
   [VIDEO MONITOR] Calling checkIfLying() with title: [title]
   [CHATBOT] checkIfLying() called with actualContent: [title]
   [CHATBOT] Retrieved intention: {...}
   ```

## What to Look For

### ✅ Expected Behavior

If everything is working, you should see:

1. **Video monitoring starts:**
   ```
   [VIDEO MONITOR] Starting video monitoring...
   [VIDEO MONITOR] YouTube detected, setting up monitoring
   ```

2. **Title is detected:**
   ```
   [VIDEO MONITOR] Video title detected: Some Video Title
   ```

3. **Intention is retrieved:**
   ```
   [CHATBOT] Retrieved intention: {stated: "Python tutorial", timestamp: ..., siteVisited: "youtube.com"}
   ```

4. **Lie is detected (if watching entertainment):**
   ```
   [CHATBOT] User is LYING! Clearing intention and returning block response
   [VIDEO MONITOR] LIE DETECTED! Mounting overlay...
   ```

5. **Overlay appears with angry cat message**

### ❌ Common Issues

#### Issue 1: No intention found
```
[CHATBOT] No intention found in sessionStorage
```
**Cause:** The intention wasn't saved when you got access from the chatbot.
**Fix:** Make sure you click "Enter Site" button after the cat grants access.

#### Issue 2: Video title not detected
```
[VIDEO MONITOR] No title element found
```
**Cause:** YouTube's DOM structure changed or the page hasn't loaded yet.
**Fix:** Wait a few seconds and check if the periodic check (every 3 seconds) finds it.

#### Issue 3: No API key
```
[CHATBOT] No API key, using simple fallback check
```
**Cause:** Gemini API key not configured.
**Fix:** This is OK - the simple fallback should still work for basic keywords.

#### Issue 4: Intention expired
```
[CHATBOT] Intention expired (>30 minutes old), clearing
```
**Cause:** More than 30 minutes passed since you got access.
**Fix:** Get access again by visiting a blocked site and talking to the cat.

## Debug Checklist

- [ ] Extension rebuilt with `npm run build`
- [ ] Extension reloaded in Chrome (`chrome://extensions`)
- [ ] DevTools console is open
- [ ] Visited a blocked site (YouTube)
- [ ] Told the cat you want to watch study content
- [ ] Clicked "Enter Site" button
- [ ] Checked console for `[VIDEO MONITOR]` logs
- [ ] Checked console for `[CHATBOT]` logs
- [ ] Navigated to an entertainment video
- [ ] Checked if intention is in sessionStorage

## Manual SessionStorage Check

You can manually check if the intention is saved:

1. Open DevTools Console
2. Type: `sessionStorage.getItem('social-detox-user-intention')`
3. You should see something like:
   ```json
   {"stated":"Python tutorial","timestamp":1234567890,"siteVisited":"youtube.com"}
   ```

If it returns `null`, the intention wasn't saved properly.

## Testing Simple Fallback (Without API Key)

The simple fallback checks for these keywords:

**Study keywords:** study, learn, tutorial, education
**Entertainment keywords:** fun, entertainment, funny, meme, game, music video

To test:
1. Say: "I want to watch a **tutorial**" (should be allowed)
2. Then watch a video with "**music video**" or "**funny**" in the title
3. The simple fallback should detect the lie

## Next Steps

After running the test:

1. **Copy all console logs** (especially those with `[VIDEO MONITOR]` and `[CHATBOT]`)
2. **Share the logs** so we can see exactly what's happening
3. **Note any errors** (shown in red in the console)

## Additional Debug Commands

Run these in the console to check state:

```javascript
// Check if intention is saved
sessionStorage.getItem('social-detox-user-intention')

// Check if API key is set
localStorage.getItem('social-detox-gemini-key')

// Manually trigger video check (if monitoring is running)
// (This won't work directly, but you can navigate to a new video)
```

## Files Modified

- `src/content.ts` - Added debug logs to video monitoring
- `src/chatbot.ts` - Added debug logs to intention checking and lie detection
- Both files rebuilt into `dist/` folder
