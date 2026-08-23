# Lie Detection Fix - Skipping Checks Issue

## Problem

The lie detection feature was skipping checks even when the user navigated to different videos. Console logs showed:

```
[VIDEO MONITOR] checkVideoTitle() called
[VIDEO MONITOR] Found title element with selector: h1.ytd-watch-metadata
[VIDEO MONITOR] Video title detected: Tony Stark - Starboy (The Weeknd)
[VIDEO MONITOR] title unchanged or empty, skipping check
```

This pattern repeated for every video, preventing the lie detection from ever running.

## Root Cause

The video monitoring system (`startVideoMonitoring()`) starts immediately when the content script loads, **before** the user has stated their intention. The sequence was:

1. User lands on YouTube → Video monitoring starts
2. First video title detected → `lastCheckedTitle` set
3. MutationObserver and periodic checks trigger repeatedly on the same video
4. Each check sees the title hasn't changed, so it skips
5. User states intention and gets access
6. User navigates to a new video
7. New title detected, but `checkIfLying()` is called...
8. **BUT** `checkIfLying()` returns `null` because no intention was saved yet (or the intention check was happening at the wrong time)

The critical issue: **The code was checking if the title changed BEFORE checking if an intention exists**. This meant:
- If no intention exists, we can't detect lies
- But the code was still updating `lastCheckedTitle` and skipping the actual lie detection

## Solution

Added an early check in `checkVideoTitle()` to verify that an intention exists in `sessionStorage` **before** doing any title comparison or lie detection:

```typescript
async function checkVideoTitle(): Promise<void> {
  console.log('[VIDEO MONITOR] checkVideoTitle() called')
  
  // CRITICAL FIX: Check if user has stated an intention FIRST
  // If no intention exists, we can't check for lies yet
  const hasIntention = sessionStorage.getItem('social-detox-user-intention')
  console.log('[VIDEO MONITOR] Intention exists in sessionStorage:', !!hasIntention)
  
  if (!hasIntention) {
    console.log('[VIDEO MONITOR] No intention saved yet, skipping lie detection')
    return
  }
  
  // ... rest of the title checking logic
}
```

### Additional Improvements

1. **Better logging**: Added log to show whether intention exists before checking
2. **Reset on lie detection**: Clear `lastCheckedTitle` after catching a lie so we can check again if they dismiss the overlay
3. **More descriptive skip message**: Show what `lastCheckedTitle` was when skipping

## Testing

To verify the fix works:

1. **Load YouTube** → Should see logs showing "No intention saved yet, skipping lie detection"
2. **State intention** (e.g., "I want to learn JavaScript tutorials")
3. **Get access** → Overlay dismisses
4. **Navigate to a different video** → Should see:
   - "Intention exists in sessionStorage: true"
   - "New title detected, checking for lies..."
   - "Calling checkIfLying() with title: [video title]"
5. **If lying** → Overlay should appear with angry cat message

## Files Changed

- `src/content.ts`: Added intention check before title comparison in `checkVideoTitle()`

## Expected Console Output (After Fix)

### Before stating intention:
```
[VIDEO MONITOR] checkVideoTitle() called
[VIDEO MONITOR] Intention exists in sessionStorage: false
[VIDEO MONITOR] No intention saved yet, skipping lie detection
```

### After stating intention and navigating to new video:
```
[VIDEO MONITOR] checkVideoTitle() called
[VIDEO MONITOR] Intention exists in sessionStorage: true
[VIDEO MONITOR] Found title element with selector: h1.ytd-watch-metadata
[VIDEO MONITOR] Video title detected: JavaScript Tutorial for Beginners
[VIDEO MONITOR] New title detected, checking for lies...
[VIDEO MONITOR] Calling checkIfLying() with title: JavaScript Tutorial for Beginners
[CHATBOT] checkIfLying() called with actualContent: JavaScript Tutorial for Beginners
[CHATBOT] Retrieved intention: {stated: "learn JavaScript", timestamp: 1234567890, siteVisited: "youtube.com"}
[VIDEO MONITOR] No lie detected, user is honest
```

### If user lies:
```
[VIDEO MONITOR] checkVideoTitle() called
[VIDEO MONITOR] Intention exists in sessionStorage: true
[VIDEO MONITOR] Found title element with selector: h1.ytd-watch-metadata
[VIDEO MONITOR] Video title detected: Funny Cat Videos Compilation
[VIDEO MONITOR] New title detected, checking for lies...
[VIDEO MONITOR] Calling checkIfLying() with title: Funny Cat Videos Compilation
[CHATBOT] checkIfLying() called with actualContent: Funny Cat Videos Compilation
[CHATBOT] Retrieved intention: {stated: "learn JavaScript", timestamp: 1234567890, siteVisited: "youtube.com"}
[CHATBOT] User is LYING! Clearing intention and returning block response
[VIDEO MONITOR] LIE DETECTED! Mounting overlay...
[VIDEO MONITOR] Overlay mounted successfully
```
