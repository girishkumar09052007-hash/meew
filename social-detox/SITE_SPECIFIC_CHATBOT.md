# Site-Specific Chatbot Behavior Implementation

## Overview
Implemented adaptive chatbot behavior that recognizes different types of websites and adjusts its interaction accordingly.

## Changes Made

### 1. **chatbot.ts** - Core Logic
Added site categorization and message generation functions:

#### New Type
```typescript
export type SiteCategory = 'entertainment-only' | 'mixed-purpose'
```

#### New Functions

**`getSiteCategory(hostname: string): SiteCategory`**
- Categorizes sites into two types:
  - **entertainment-only**: Instagram, TikTok, Facebook, Twitter/X, Reddit, Netflix, Hulu, Twitch, Snapchat, 9gag, Imgur
  - **mixed-purpose**: YouTube, Vimeo, and other sites that can have study content

**`getInitialMessage(hostname: string): string`**
- Returns site-specific initial message
- For entertainment-only sites: "Hey! 🐱 [SiteName] is for entertainment only. There's no study content here. Take a break and come back when you're done with work!"
- For mixed-purpose sites: Standard question about intention

**`shouldAskIntention(hostname: string): boolean`**
- Returns `true` for mixed-purpose sites (show chat input)
- Returns `false` for entertainment-only sites (hide chat input)

### 2. **overlay.ts** - UI Updates

#### Import Changes
```typescript
import { getInitialMessage, shouldAskIntention } from './chatbot'
```

#### buildOverlayHTML Function
- Uses `getInitialMessage(entry.hostname)` instead of hardcoded `INITIAL_MESSAGE`
- Conditionally sets chat input display based on `shouldAskIntention()`
- Chat input row CSS: `display: ${chatInputDisplay}` (flex or none)

#### mountOverlay Function
- Added `isEntertainmentOnly` check
- Only sets up chat input event listeners for mixed-purpose sites
- Only focuses input for mixed-purpose sites

## Behavior

### Entertainment-Only Sites (Instagram, TikTok, etc.)
1. ✅ Shows cat with blocking message
2. ✅ Displays entertainment-only message (no study content available)
3. ✅ **Hides chat input** (no conversation needed)
4. ✅ Only shows "Go Back" button
5. ✅ No lie detection needed (no valid study reason exists)

### Mixed-Purpose Sites (YouTube, Vimeo, etc.)
1. ✅ Shows cat with standard question
2. ✅ Asks "What are you planning to watch?"
3. ✅ **Shows chat input** for user response
4. ✅ Performs AI-based intention analysis
5. ✅ Allows access for study-related content
6. ✅ Performs lie detection if access granted

## Entertainment-Only Sites List
- instagram.com
- tiktok.com
- facebook.com
- twitter.com / x.com
- reddit.com
- netflix.com
- hulu.com
- twitch.tv
- snapchat.com
- 9gag.com
- imgur.com

## Testing

### Build Status
✅ Project builds successfully with no TypeScript errors

### Manual Testing Checklist
- [ ] Visit Instagram → Should show entertainment-only message, no chat input
- [ ] Visit TikTok → Should show entertainment-only message, no chat input
- [ ] Visit YouTube → Should ask for intention with chat input visible
- [ ] Visit Vimeo → Should ask for intention with chat input visible
- [ ] Verify "Go Back" button works on all sites
- [ ] Verify chat input is truly hidden (not just display:none but also no event listeners)

## Files Modified
1. `src/chatbot.ts` - Added site categorization logic
2. `src/overlay.ts` - Updated UI to use site-specific behavior

## Benefits
1. **Better UX**: No pointless conversation for pure entertainment sites
2. **Clearer messaging**: Users immediately know entertainment sites have no valid study reason
3. **Reduced friction**: Faster blocking for obvious entertainment sites
4. **Maintained flexibility**: Mixed-purpose sites still allow study-related access
5. **Extensible**: Easy to add more sites to either category

## Future Enhancements
- Add user preference to customize site categories
- Allow users to add custom sites to entertainment-only list
- Add more granular categories (e.g., "work-only", "news", etc.)
