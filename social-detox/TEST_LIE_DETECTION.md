# Testing the Lie Detection Fix

## Quick Test Steps

### 1. Reload the Extension
1. Open Chrome and go to `chrome://extensions/`
2. Find "Social Detox" extension
3. Click the refresh icon to reload it
4. Make sure it's enabled

### 2. Test Before Stating Intention
1. Open YouTube (or navigate to a blocked site)
2. Open DevTools (F12) and go to Console tab
3. You should see logs like:
   ```
   [VIDEO MONITOR] Starting video monitoring...
   [VIDEO MONITOR] YouTube detected, setting up monitoring
   [VIDEO MONITOR] checkVideoTitle() called
   [VIDEO MONITOR] Intention exists in sessionStorage: false
   [VIDEO MONITOR] No intention saved yet, skipping lie detection
   ```
4. **This is the fix!** Before, it would try to check the title even without an intention.

### 3. State Your Intention
1. In the overlay chat, type something like: "I want to learn JavaScript tutorials"
2. The cat should grant you access
3. Click "Enter Site" button
4. The overlay should disappear

### 4. Test Lie Detection (Honest Case)
1. Navigate to a video that matches your intention (e.g., "JavaScript Tutorial for Beginners")
2. Check the console - you should see:
   ```
   [VIDEO MONITOR] checkVideoTitle() called
   [VIDEO MONITOR] Intention exists in sessionStorage: true
   [VIDEO MONITOR] Found title element with selector: h1.ytd-watch-metadata
   [VIDEO MONITOR] Video title detected: JavaScript Tutorial for Beginners
   [VIDEO MONITOR] New title detected, checking for lies...
   [VIDEO MONITOR] Calling checkIfLying() with title: JavaScript Tutorial for Beginners
   [CHATBOT] checkIfLying() called with actualContent: JavaScript Tutorial for Beginners
   [CHATBOT] Retrieved intention: {...}
   [VIDEO MONITOR] No lie detected, user is honest
   ```
3. The overlay should NOT appear (you're being honest!)

### 5. Test Lie Detection (Lying Case)
1. Navigate to a video that DOESN'T match your intention (e.g., "Funny Cat Videos" or "Music Video")
2. Check the console - you should see:
   ```
   [VIDEO MONITOR] checkVideoTitle() called
   [VIDEO MONITOR] Intention exists in sessionStorage: true
   [VIDEO MONITOR] Found title element with selector: h1.ytd-watch-metadata
   [VIDEO MONITOR] Video title detected: Funny Cat Videos Compilation
   [VIDEO MONITOR] New title detected, checking for lies...
   [VIDEO MONITOR] Calling checkIfLying() with title: Funny Cat Videos Compilation
   [CHATBOT] checkIfLying() called with actualContent: Funny Cat Videos Compilation
   [CHATBOT] Retrieved intention: {...}
   [CHATBOT] User is LYING! Clearing intention and returning block response
   [VIDEO MONITOR] LIE DETECTED! Mounting overlay...
   [VIDEO MONITOR] Overlay mounted successfully
   ```
3. **The overlay should appear with an angry cat message!** 🐱😾

## What Was Fixed?

**Before:** The video monitor would check the title repeatedly on the same video before the user stated their intention, setting `lastCheckedTitle` but never actually calling `checkIfLying()`. When the user finally stated their intention and navigated to a new video, the check would be skipped because the logic was wrong.

**After:** The video monitor now checks if an intention exists in `sessionStorage` BEFORE doing any title comparison. This means:
- ✅ No wasted checks before intention is stated
- ✅ Lie detection only runs when it makes sense (after intention is saved)
- ✅ Better logging to debug issues
- ✅ Proper flow: intention → navigate → detect lies

## Troubleshooting

### If lie detection still doesn't work:

1. **Check if intention is saved:**
   - Open DevTools Console
   - Type: `sessionStorage.getItem('social-detox-user-intention')`
   - Should return a JSON string with your intention

2. **Check if API key is set:**
   - Type: `localStorage.getItem('social-detox-gemini-key')`
   - If null, the extension will use simple keyword matching instead of AI

3. **Clear session and try again:**
   - Type: `sessionStorage.clear()`
   - Reload the page
   - State a new intention

4. **Check for errors:**
   - Look for red error messages in the console
   - Check if `[CHATBOT]` logs show any errors

## Expected Behavior Summary

| Scenario | Expected Result |
|----------|----------------|
| Before stating intention | Logs show "No intention saved yet, skipping lie detection" |
| After stating intention (honest video) | Logs show "No lie detected, user is honest" - no overlay |
| After stating intention (lying video) | Logs show "LIE DETECTED!" - overlay appears with angry cat |
| Navigating between videos | Each new video title triggers a lie check |
| Same video (no navigation) | Title unchanged, check skipped (performance optimization) |
