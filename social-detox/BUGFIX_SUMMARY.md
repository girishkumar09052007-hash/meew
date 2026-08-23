# Lie Detection Feature - Bug Fix Summary

## Problem
The lie detection feature was not working. When users claimed to watch study content but then watched entertainment videos, the cat overlay did not appear to catch them lying.

## Root Cause
**Critical Bug Found:** The overlay component (`overlay.ts`) was hardcoded to always display `INITIAL_MESSAGE` ("Hey there! 🐱 Before you enter...") instead of using the custom `motivationalMessage` from the settings.

This meant that even when the lie detection logic correctly identified a lie and set a custom angry message, the overlay would ignore it and show the generic initial message instead.

## Fix Applied

### File: `src/overlay.ts` (Line ~180)

**Before:**
```typescript
<div class="chat-text" id="sd-cat-msg">${INITIAL_MESSAGE}</div>
```

**After:**
```typescript
<div class="chat-text" id="sd-cat-msg">${escapeHtml(config.settings.motivationalMessage || INITIAL_MESSAGE)}</div>
```

Now the overlay will:
1. Use the custom `motivationalMessage` if provided (e.g., the lie detection message)
2. Fall back to `INITIAL_MESSAGE` if no custom message is set

## Additional Improvements

### 1. Comprehensive Debug Logging

Added detailed console logging to help diagnose issues:

**In `content.ts`:**
- `[VIDEO MONITOR]` prefix for all video monitoring logs
- Logs when monitoring starts
- Logs when video titles are detected
- Logs when lie checking is triggered
- Logs when overlay is mounted

**In `chatbot.ts`:**
- `[CHATBOT]` prefix for all chatbot logs
- Logs when intentions are saved/retrieved
- Logs API calls and responses
- Logs lie detection results

### 2. Test Tools Created

**`test-intention.html`** - A standalone test page to:
- Check if intention is stored in sessionStorage
- Manually save test intentions
- Clear intentions
- Check API key status

**`DEBUG_GUIDE.md`** - Complete debugging instructions with:
- Step-by-step testing procedure
- Expected log output
- Common issues and fixes
- Debug checklist

## How to Test

### Quick Test (5 minutes)

1. **Rebuild and reload:**
   ```bash
   npm run build
   ```
   Then reload the extension in Chrome (`chrome://extensions` → Reload button)

2. **Open DevTools Console** (F12) and filter by `[VIDEO MONITOR]` or `[CHATBOT]`

3. **Test the flow:**
   - Visit YouTube (should trigger the cat overlay)
   - Tell the cat: "I want to watch a Python tutorial"
   - Click "Enter Site" when granted access
   - Navigate to an entertainment video (music video, comedy, gaming)
   - **Expected:** Angry cat overlay appears with lie detection message

### Alternative Test (Using test-intention.html)

1. Open `test-intention.html` in your browser
2. Click "Save Test Intention" to manually create an intention
3. Go to YouTube and watch an entertainment video
4. The lie detection should trigger

## Expected Behavior

### When Working Correctly:

1. **User gets access:**
   ```
   [CHATBOT] Saving intention: {stated: "Python tutorial", ...}
   ```

2. **Video monitoring starts:**
   ```
   [VIDEO MONITOR] Starting video monitoring...
   [VIDEO MONITOR] YouTube detected, setting up monitoring
   ```

3. **Entertainment video detected:**
   ```
   [VIDEO MONITOR] Video title detected: "Funny Cat Videos Compilation"
   [CHATBOT] checkIfLying() called with actualContent: "Funny Cat Videos Compilation"
   [CHATBOT] User is LYING! Clearing intention and returning block response
   [VIDEO MONITOR] LIE DETECTED! Mounting overlay...
   ```

4. **Overlay appears with angry message:**
   - Shows custom lie detection message (e.g., "🚨 You lied to me! 🐱😾")
   - User can go back or try to explain

## Files Modified

1. **`src/overlay.ts`** - Fixed to use `motivationalMessage` from settings
2. **`src/content.ts`** - Added comprehensive debug logging
3. **`src/chatbot.ts`** - Added comprehensive debug logging

## Files Created

1. **`DEBUG_GUIDE.md`** - Complete debugging instructions
2. **`test-intention.html`** - Standalone testing tool
3. **`BUGFIX_SUMMARY.md`** - This file

## Technical Details

### How Lie Detection Works

1. **Intention Storage:**
   - When user gets access, their stated intention is saved to `sessionStorage`
   - Key: `social-detox-user-intention`
   - Expires after 30 minutes

2. **Video Monitoring:**
   - Runs only on YouTube (`youtube.com`)
   - Uses `MutationObserver` to detect video title changes
   - Checks every 3 seconds as backup

3. **Lie Detection:**
   - Compares stated intention with actual video title
   - Uses Gemini AI if API key is configured
   - Falls back to simple keyword matching
   - Study keywords: study, learn, tutorial, education
   - Entertainment keywords: fun, entertainment, funny, meme, game, music video

4. **Overlay Display:**
   - Creates synthetic block entry with ID `lie-detection`
   - Sets custom `motivationalMessage` with angry cat message
   - Mounts overlay with lie detection message

## Troubleshooting

### If lie detection still doesn't work:

1. **Check console logs** - Look for `[VIDEO MONITOR]` and `[CHATBOT]` messages
2. **Verify intention is saved** - Use `test-intention.html` or check sessionStorage
3. **Check video title detection** - Logs should show "Video title detected: ..."
4. **Verify lie check is called** - Logs should show "Calling checkIfLying()..."
5. **Check for errors** - Look for red error messages in console

### Common Issues:

- **No intention found:** Make sure to click "Enter Site" after getting access
- **Intention expired:** Get access again (expires after 30 minutes)
- **Video title not detected:** Wait a few seconds for page to load
- **API errors:** Simple fallback will still work without API key

## Next Steps

If the issue persists after this fix:
1. Share console logs (especially `[VIDEO MONITOR]` and `[CHATBOT]` messages)
2. Check sessionStorage for the intention
3. Try the manual test using `test-intention.html`
4. Verify the extension was rebuilt and reloaded

## Confidence Level

**High** - The root cause has been identified and fixed. The overlay was simply not displaying the custom message. With comprehensive debug logging added, any remaining issues will be easy to diagnose.
