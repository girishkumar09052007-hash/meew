# Requirements: Social Detox Browser Extension

## Overview

Social Detox is a Manifest V3 Chrome extension that intercepts navigation to user-configured distracting websites and displays a full-viewport cat overlay, blocking the page content until the user navigates away or a cooldown timer expires.

---

## Requirements

### 1. URL Blocking

#### 1.1
The extension MUST intercept navigation events for every tab using `chrome.webNavigation.onCommitted`.

#### 1.2
The extension MUST check the navigated URL against the stored blocklist on every navigation event.

#### 1.3
The extension MUST match a URL as blocked if and only if there exists an enabled `BlockEntry` whose hostname equals the navigated URL's hostname or is a suffix of it (subdomain matching).

#### 1.4
The extension MUST NOT trigger the overlay for any URL whose hostname does not match any enabled blocklist entry.

#### 1.5
The extension MUST NOT trigger the overlay when the master switch (`settings.enabled`) is `false`, regardless of blocklist contents.

#### 1.6
The extension MUST NOT trigger the overlay for a `BlockEntry` with `enabled: false`, even if its hostname matches the navigated URL.

#### 1.7
The extension MUST handle non-HTTP URLs (e.g., `chrome://`, `about:blank`, `data:`) gracefully by treating them as unblocked without throwing an error.

---

### 2. Cat Overlay

#### 2.1
When a blocked URL is detected, the extension MUST inject a full-viewport overlay onto the page before the user can interact with the page content.

#### 2.2
The overlay MUST be rendered inside a closed Shadow DOM root attached to a host element appended to `document.body`, so the host page's CSS cannot affect the overlay's appearance.

#### 2.3
The overlay MUST display an animated cat sprite using `requestAnimationFrame`, cycling through frames at a configurable frame duration.

#### 2.4
The overlay MUST display the label of the blocked site and a motivational message.

#### 2.5
The overlay MUST include a "Go Back" button that calls `history.back()` when clicked.

#### 2.6
The overlay MUST disable page scroll by setting `document.body.style.overflow = "hidden"` while active.

#### 2.7
Calling `mountOverlay` multiple times for the same tab MUST result in exactly one overlay being present in the DOM (idempotent mount).

#### 2.8
After `unmountOverlay` completes, no overlay elements, animation frames (`cancelAnimationFrame`), or interval timers (`clearInterval`) MUST remain active, and page scroll MUST be restored.

---

### 3. Cooldown Timer

#### 3.1
If `settings.cooldownSeconds > 0`, the overlay MUST display a countdown timer showing the remaining seconds.

#### 3.2
The countdown timer MUST decrement by one each second and call a render callback with the remaining time.

#### 3.3
When the countdown reaches zero, the overlay MUST be automatically unmounted and the `onExpire` callback MUST be called exactly once.

#### 3.4
If `settings.cooldownSeconds = 0`, no timer is shown and the overlay persists until the user clicks "Go Back".

---

### 4. Popup UI

#### 4.1
The popup MUST load and display the current blocklist when opened.

#### 4.2
The popup MUST allow the user to add a new site to the blocklist by entering a URL or hostname.

#### 4.3
The popup MUST validate user input using `validateUrl` before adding an entry, and display a descriptive error message for invalid input.

#### 4.4
The popup MUST prevent adding a hostname that already exists in the blocklist and display a user-friendly message ("This site is already blocked.").

#### 4.5
The popup MUST allow the user to remove any existing entry from the blocklist.

#### 4.6
The popup MUST allow the user to toggle the global enabled/disabled state of the extension.

---

### 5. Storage

#### 5.1
All blocklist and settings data MUST be persisted in `chrome.storage.sync` so it is consistent across the user's devices.

#### 5.2
After `addToBlockList(entry)`, a subsequent call to `getBlockList()` MUST return a list that contains `entry`.

#### 5.3
After `removeFromBlockList(id)`, a subsequent call to `getBlockList()` MUST return a list that does not contain any entry with that `id`.

#### 5.4
If `chrome.storage.sync` is unavailable, the extension MUST fall back to `chrome.storage.local` and continue functioning without blocking.

#### 5.5
The storage service MUST expose typed async methods: `getSettings`, `saveSettings`, `getBlockList`, `addToBlockList`, `removeFromBlockList`, `clearBlockList`.

---

### 6. Data Validation

#### 6.1
A `BlockEntry` hostname MUST be a valid hostname (no protocol, no path, no port, not an IP address, not empty).

#### 6.2
A `BlockEntry` label MUST be between 1 and 64 characters.

#### 6.3
`settings.cooldownSeconds` MUST be 0 or a positive integer no greater than 3600.

#### 6.4
`settings.motivationalMessage` MUST be no more than 200 characters.

#### 6.5
`validateUrl` MUST accept input with or without a protocol prefix, normalizing it to a lowercase hostname.

#### 6.6
`validateUrl` MUST reject IP addresses with an appropriate error message.

---

### 7. Architecture and Build

#### 7.1
The extension MUST be built as a Manifest V3 Chrome extension using TypeScript, Vite, and CRXJS.

#### 7.2
The extension MUST consist of: a background service worker (`background.ts`), a content script (`content.ts`), a cat overlay module (`overlay.ts`), a popup UI (`popup.ts` + `popup.html`), and a storage service (`storage.ts`).

#### 7.3
All cat animation assets MUST be bundled as base64-encoded sprites inside the extension package — no remote asset loading.

#### 7.4
The extension MUST use `webextension-polyfill` for cross-browser API compatibility.

#### 7.5
The extension MUST request only the minimum required permissions: `storage`, `tabs`, `webNavigation`, `scripting`.

#### 7.6
The extension MUST NOT use `eval` or execute remote scripts.

---

### 8. Testing

#### 8.1
Pure functions (`isBlocked`, `hostnameMatches`, `validateUrl`, `extractHostname`) MUST have unit tests written with Vitest covering normal cases, edge cases, and error conditions.

#### 8.2
Property-based tests using fast-check MUST be written for the invariants defined in the design's Correctness Properties section.

#### 8.3
Integration tests using Playwright with `playwright-crx` MUST verify end-to-end flows: overlay appears on blocked navigation, no overlay on unblocked navigation, popup add/remove, and master switch toggle.
