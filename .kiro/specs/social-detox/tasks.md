# Implementation Plan: Social Detox Browser Extension

## Overview

Implement a Manifest V3 Chrome extension in TypeScript using Vite + CRXJS. The build proceeds in layers: project scaffolding → data models and storage → core blocking logic → cat overlay → popup UI → background/content script wiring → integration tests.

## Tasks

- [x] 1. Scaffold project structure and configuration
  - Initialize a Vite + CRXJS project with TypeScript support
  - Create `manifest.json` (MV3) declaring background service worker, content script, popup, and required permissions (`storage`, `tabs`, `webNavigation`, `scripting`)
  - Add `webextension-polyfill` dependency and configure TypeScript paths
  - Set up Vitest for unit/property tests and Playwright + `playwright-crx` for integration tests
  - Configure `tsconfig.json` with strict mode
  - _Requirements: 7.1, 7.2, 7.4, 7.5_

- [x] 2. Define data models and implement storage service
  - [x] 2.1 Create TypeScript interfaces and types
    - Define `BlockEntry`, `Settings`, `BlockList`, `BlockConfig`, `ExtensionMessage`, `CatVariant` in `src/types.ts`
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 2.2 Implement `StorageService` in `src/storage.ts`
    - Implement `getSettings`, `saveSettings`, `getBlockList`, `addToBlockList`, `removeFromBlockList`, `clearBlockList` using `chrome.storage.sync`
    - Add fallback to `chrome.storage.local` when sync is unavailable
    - Guard `addToBlockList` against duplicate hostnames
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 4.4_

  - [ ]* 2.3 Write unit tests for `StorageService`
    - Mock `chrome.storage` API; test add, remove, duplicate guard, and fallback behaviour
    - _Requirements: 5.2, 5.3, 5.4_

  - [ ]* 2.4 Write property test: storage round-trip consistency
    - **Property 9: Storage consistency** — after `addToBlockList(entry)`, `getBlockList()` always contains `entry`; after `removeFromBlockList(id)`, result never contains that `id`
    - **Validates: Requirements 5.2, 5.3**
    - _Requirements: 5.2, 5.3_

- [x] 3. Implement URL utility functions
  - [x] 3.1 Implement `extractHostname` in `src/utils.ts`
    - Return lowercase hostname for valid URLs; return `null` for `chrome://`, `about:blank`, `data:`, and malformed inputs
    - _Requirements: 1.7_

  - [x] 3.2 Implement `hostnameMatches` in `src/utils.ts`
    - Return `true` for exact match or subdomain match (`candidate` ends with `"." + pattern`); case-insensitive
    - _Requirements: 1.3_

  - [x] 3.3 Implement `isBlocked` in `src/utils.ts`
    - Iterate enabled blocklist entries; return `true` on first hostname match; return `false` for empty list or no match
    - _Requirements: 1.2, 1.3, 1.4, 1.6_

  - [x] 3.4 Implement `validateUrl` in `src/utils.ts`
    - Prepend `https://` if no protocol present; parse with `URL` constructor; reject empty strings, IP addresses; return `{ valid, hostname, error }`
    - _Requirements: 6.1, 6.5, 6.6_

  - [ ]* 3.5 Write unit tests for URL utilities
    - `isBlocked`: empty list, matching entry, disabled entry, subdomain variants, malformed URLs
    - `hostnameMatches`: exact match, subdomain match, non-match, case insensitivity
    - `validateUrl`: empty string, valid hostname, URL with protocol, IP address, garbage input
    - `extractHostname`: valid URLs, `chrome://`, `about:blank`, `data:` URIs
    - _Requirements: 1.2, 1.3, 1.4, 1.6, 1.7, 6.1, 6.5, 6.6_

  - [ ]* 3.6 Write property test: `isBlocked` never true for empty blocklist
    - **Property 1: Blocking completeness (empty list)** — `isBlocked(url, [])` is always `false` for any URL string
    - **Validates: Requirements 1.4**

  - [ ]* 3.7 Write property test: `hostnameMatches` reflexivity
    - **Property 2: Reflexivity** — `hostnameMatches(x, x)` is always `true` for any valid hostname `x`
    - **Validates: Requirements 1.3**

  - [ ]* 3.8 Write property test: `hostnameMatches` asymmetry
    - **Property 3: Asymmetry** — `hostnameMatches("sub.x.com", "x.com")` is `true` but `hostnameMatches("x.com", "sub.x.com")` is `false` for arbitrary valid hostnames
    - **Validates: Requirements 1.3**

  - [ ]* 3.9 Write property test: `validateUrl` rejects empty strings
    - **Property 4: Empty input always invalid** — `validateUrl("")` and `validateUrl("   ")` always return `valid: false`
    - **Validates: Requirements 6.5**

- [x] 4. Checkpoint — Ensure all tests pass
  - Run `vitest --run` and confirm all unit and property tests pass. Ask the user if any questions arise.

- [x] 5. Implement cat overlay (`src/overlay.ts`)
  - [x] 5.1 Implement `runAnimationLoop`
    - Accept sprite sheet, frame count, frame duration, and canvas; use `requestAnimationFrame`; advance frame only when `elapsed >= frameDuration`; return animation ID
    - Loop invariant: `0 ≤ currentFrame < frameCount` at all times
    - _Requirements: 2.3_

  - [x] 5.2 Implement `startCooldownTimer`
    - Use `setInterval` at 1000 ms; decrement remaining; call `renderCallback(remaining)` each tick; call `onExpire()` exactly once at zero; clear interval after expiry
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 5.3 Implement `mountOverlay`
    - Create host `<div id="social-detox-host">` and attach a closed Shadow DOM root
    - Render full-viewport overlay (`position: fixed; z-index: 2147483647`) with cat canvas, site label, motivational message, and "Go Back" button
    - Set `document.body.style.overflow = "hidden"`
    - Start animation loop with bundled base64 sprite sheet
    - If `cooldownSeconds > 0`, start cooldown timer
    - Guard against duplicate mount (idempotent)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 7.3_

  - [x] 5.4 Implement `unmountOverlay`
    - Remove host element from `document.body`; cancel animation frame; clear any active interval; restore `document.body.style.overflow = ""`
    - Must be idempotent (safe to call when no overlay is mounted)
    - _Requirements: 2.8_

  - [ ]* 5.5 Write unit tests for overlay lifecycle
    - Test idempotent mount (calling twice leaves one overlay), clean unmount (no leftover elements/timers), cooldown timer expiry triggers unmount
    - _Requirements: 2.7, 2.8, 3.3_

  - [ ]* 5.6 Write property test: cooldown timer calls `onExpire` exactly once
    - **Property 8: Cooldown expiry** — for any `seconds > 0`, `onExpire` is called exactly once after `seconds` ticks and the interval is cleared
    - **Validates: Requirements 3.3**

- [x] 6. Implement background service worker (`src/background.ts`)
  - [x] 6.1 Register navigation listener and blocking logic
    - Listen on `chrome.webNavigation.onCommitted`
    - Load blocklist and settings from `StorageService` on each event
    - Short-circuit if `settings.enabled = false`
    - Call `isBlocked`; if blocked, find matching entry, inject content script, send `BLOCK_PAGE` message
    - _Requirements: 1.1, 1.2, 1.5, 7.2_

  - [x] 6.2 Implement content script injection with retry
    - Try `chrome.tabs.sendMessage`; on failure inject via `chrome.scripting.executeScript` and retry once
    - Log a warning and skip if still failing after retry
    - _Requirements: 1.1_

  - [ ]* 6.3 Write unit tests for background blocking logic
    - Test: master switch off → no message sent; disabled entry → no message sent; matching enabled entry → message sent; non-matching URL → no message sent
    - _Requirements: 1.2, 1.4, 1.5, 1.6_

- [x] 7. Implement content script (`src/content.ts`)
  - Listen on `chrome.runtime.onMessage`
  - On `BLOCK_PAGE`: call `mountOverlay(config)`, deferring if `document.body` is not yet available
  - On `UNBLOCK_PAGE`: call `unmountOverlay()`
  - On `SETTINGS_UPDATED`: update local settings reference
  - _Requirements: 2.1, 2.8, 7.2_

- [x] 8. Implement popup UI (`src/popup.ts` + `popup.html`)
  - [x] 8.1 Build popup HTML structure
    - Input field for URL entry, "Block" button, error message area, blocklist display area, master toggle switch
    - _Requirements: 4.1, 4.2, 4.5, 4.6_

  - [x] 8.2 Implement `PopupController`
    - `initialize`: load and render blocklist and current settings on popup open
    - `addEntry`: validate with `validateUrl`, check for duplicates, create `BlockEntry` with `crypto.randomUUID()`, call `storageService.addToBlockList`, re-render
    - `removeEntry`: call `storageService.removeFromBlockList`, re-render
    - `toggleExtension`: call `storageService.saveSettings` with toggled `enabled` flag
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ]* 8.3 Write unit tests for `PopupController`
    - Test add valid URL, add invalid URL shows error, add duplicate shows "already blocked" message, remove entry, toggle master switch
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ]* 8.4 Write property test: `validateUrl` round-trip
    - **Property 5: Add round-trip** — for any valid URL input, `validateUrl` returns a hostname that, when stored and retrieved via `getBlockList`, is present in the list
    - **Validates: Requirements 5.2, 6.5**

- [x] 9. Checkpoint — Ensure all tests pass
  - Run `vitest --run` and confirm all unit and property tests pass. Ask the user if any questions arise.

- [x] 10. Bundle cat sprite assets
  - Convert cat animation frames (tabby, tuxedo, orange, calico variants) to base64-encoded data URIs
  - Export sprite metadata (frame count, frame dimensions) from `src/assets/sprites.ts`
  - Verify no remote URLs are referenced anywhere in the extension
  - _Requirements: 7.3, 7.6_

- [x] 11. Wire everything together and finalize manifest
  - Confirm `manifest.json` correctly declares all entry points, permissions, and content script match patterns
  - Verify background service worker, content script, and popup all import from shared `src/types.ts` and `src/storage.ts`
  - Run `vite build` and confirm the extension package is produced without errors
  - Load the unpacked extension in Chrome and perform a manual smoke test
  - _Requirements: 7.1, 7.2, 7.5_

- [ ] 12. Write integration tests (`tests/integration/`)
  - [ ]* 12.1 Test: overlay appears on blocked navigation
    - Load unpacked extension in Playwright Chromium; navigate to a blocked URL; assert overlay host element is present in DOM
    - _Requirements: 2.1, 1.1_

  - [ ]* 12.2 Test: no overlay on unblocked navigation
    - Navigate to an unblocked URL; assert no overlay host element is present
    - _Requirements: 1.4_

  - [ ]* 12.3 Test: add site via popup triggers overlay
    - Open popup, add a site, navigate to that site, assert overlay appears
    - _Requirements: 4.2, 2.1_

  - [ ]* 12.4 Test: master switch disables blocking
    - Toggle master switch off via popup; navigate to a blocked URL; assert no overlay appears
    - _Requirements: 1.5, 4.6_

  - [ ]* 12.5 Test: cooldown auto-dismisses overlay
    - Set `cooldownSeconds = 2`; navigate to blocked URL; wait 3 seconds; assert overlay is no longer present
    - _Requirements: 3.3_

- [x] 13. Final checkpoint — Ensure all tests pass
  - Run `vitest --run` and `playwright test` and confirm all tests pass. Ask the user if any questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at logical boundaries
- Property tests validate universal correctness invariants (fast-check); unit tests validate specific examples and edge cases (Vitest)
- Integration tests require a built extension package and a Chromium binary available to Playwright
