# Video Monitor Fix: lastCheckedTitle Persistence Issue

## Problem

The video monitoring system was checking the same video repeatedly, even when the user navigated to different videos. Console logs showed:

```
[VIDEO MONITOR] Title unchanged or empty, skipping check. Last checked: Kiliye - Video Lyrical | Lokah Chapter 1: Chandra | Kalyani Priyadarshan |Naslen|Dominic Arun
```

This message appeared for EVERY video, preventing lie detection from working on subsequent videos.

## Root Cause

The original implementation tracked `lastCheckedTitle` (the video title string) to avoid duplicate checks. However, YouTube's SPA navigation causes issues:

1. When navigating to a new video, the URL changes immediately
2. The title element updates asynchronously (sometimes multiple times)
3. The MutationObserver fires multiple times during this transition
4. The title comparison `videoTitle === lastCheckedTitle` would sometimes match the old title briefly

This created a race condition where the same title could be checked multiple times, or new videos could be skipped entirely.

## Solution

Changed from tracking **video titles** to tracking **video IDs**:

### Before
```typescript
let lastCheckedTitle = ''

if (!videoTitle || videoTitle === lastCheckedTitle) {
  console.log('[VIDEO MONITOR] Title unchanged or empty, skipping check. Last checked:', lastCheckedTitle)
  return
}

lastCheckedTitle = videoTitle
```

### After
```typescript
let lastCheckedVideoId = ''

function getVideoId(url: string): string | null {
  try {
    const urlObj = new URL(url)
    return urlObj.searchParams.get('v')
  } catch {
    return null
  }
}

const currentVideoId = getVideoId(window.location.href)

if (currentVideoId === lastCheckedVideoId) {
  console.log('[VIDEO MONITOR] Same video as last check, skipping')
  return
}

lastCheckedVideoId = currentVideoId
```

## Benefits

1. **Reliable video detection**: Video IDs are unique and stable
2. **Immediate detection**: URL changes happen before title updates
3. **No race conditions**: Video ID is extracted from URL, not DOM
4. **Proper persistence**: Each video is checked exactly once

## Testing

Build the extension and test:

```bash
npm run build
```

Then load the extension in Chrome and:
1. Set an intention on YouTube
2. Navigate to a video that matches your intention
3. Navigate to a different video that doesn't match
4. Verify the lie detection overlay appears on the second video
5. Check console logs to confirm video ID tracking works

## Expected Console Output

```
[VIDEO MONITOR] Current video ID: abc123xyz
[VIDEO MONITOR] Last checked video ID: 
[VIDEO MONITOR] New video detected, checking for lies...
```

When navigating to a new video:
```
[VIDEO MONITOR] Current video ID: def456uvw
[VIDEO MONITOR] Last checked video ID: abc123xyz
[VIDEO MONITOR] New video detected, checking for lies...
```

When the same video is checked again (e.g., from MutationObserver):
```
[VIDEO MONITOR] Current video ID: def456uvw
[VIDEO MONITOR] Last checked video ID: def456uvw
[VIDEO MONITOR] Same video as last check, skipping
```
