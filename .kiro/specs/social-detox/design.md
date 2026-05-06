# Design Document: Social Detox Browser Extension

## Overview

Social Detox is a browser extension that intercepts navigation to user-configured distracting websites and overlays a playful cat character animation directly on the page, blocking the content and nudging the user back to focus. The cat sits on top of the page — immovable and unskippable — until the user either navigates away or a configurable "cooldown" timer expires.

The extension is built as a standard Manifest V3 browser extension using TypeScript, targeting Chrome and Chromium-based browsers (with Firefox compatibility as a secondary goal). It consists of a background service worker, a content script injected into blocked pages, and a popup UI for managing the blocklist and settings.

---

## Architecture

```mermaid
graph TD
    subgraph Browser Extension
        BG[Background Service Worker<br/>background.ts]
        CS[Content Script<br/>content.ts]
        POP[Popup UI<br/>popup.ts + popup.html]
        OPT[Options Page<br/>options.ts + options.html]
    end

    subgraph Storage
        ST[(chrome.storage.sync<br/>BlockList + Settings)]
    end

    subgraph Web Page
        DOM[Page DOM]
        OVL[Cat Overlay<br/>Injected Shadow DOM]
    end

    BG -- "onBeforeNavigate / onCommitted" --> CS
    BG -- "reads/writes" --> ST
    POP -- "reads/writes" --> ST
    OPT -- "reads/writes" --> ST
    CS -- "injects" --> OVL
    OVL -- "renders on top of" --> DOM
    BG -- "sends message: BLOCK_PAGE" --> CS
```

### Key Architectural Decisions

- **Manifest V3**: Uses `declarativeNetRequest` for URL matching and `chrome.scripting` to inject the content script dynamically. This avoids the deprecated `webRequest` blocking API.
- **Shadow DOM for overlay**: The cat overlay is injected into an isolated Shadow DOM root to prevent the host page's CSS from interfering with the animation.
- **No remote assets**: All cat animation frames are bundled as base64-encoded sprites inside the extension to avoid CSP issues on host pages.
- **Storage sync**: `chrome.storage.sync` keeps the blocklist consistent across the user's devices.

---

## Sequence Diagrams

### Main Flow: User Navigates to a Blocked Site

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant BG as Background Worker
    participant Storage
    participant CS as Content Script
    participant Overlay

    User->>Browser: Navigate to blocked URL
    Browser->>BG: onCommitted(tabId, url)
    BG->>Storage: getBlockList()
    Storage-->>BG: BlockList
    BG->>BG: isBlocked(url, blockList)
    alt URL is blocked
        BG->>CS: sendMessage({ type: "BLOCK_PAGE", config })
        CS->>Overlay: mountCatOverlay(config)
        Overlay-->>User: Cat appears, page content hidden
        User->>Overlay: Clicks "Go Back" button
        Overlay->>Browser: history.back() or close tab
    else URL is not blocked
        BG->>BG: no-op
    end
```

### Settings Flow: User Adds a Site to Blocklist

```mermaid
sequenceDiagram
    participant User
    participant Popup
    participant Storage

    User->>Popup: Opens extension popup
    Popup->>Storage: getBlockList()
    Storage-->>Popup: BlockList
    User->>Popup: Types URL + clicks "Block"
    Popup->>Popup: validateUrl(input)
    alt Valid URL
        Popup->>Storage: addToBlockList(entry)
        Storage-->>Popup: Updated BlockList
        Popup-->>User: Shows updated list
    else Invalid URL
        Popup-->>User: Shows validation error
    end
```

---

## Components and Interfaces

### Component 1: Background Service Worker (`background.ts`)

**Purpose**: Listens for tab navigation events, checks URLs against the blocklist, and instructs the content script to activate the overlay.

**Interface**:
```typescript
interface BackgroundService {
  onInstalled(): void
  onTabCommitted(tabId: number, url: string): Promise<void>
  isBlocked(url: string, blockList: BlockList): boolean
  injectContentScript(tabId: number): Promise<void>
  sendBlockMessage(tabId: number, config: BlockConfig): Promise<void>
}
```

**Responsibilities**:
- Register `chrome.tabs.onUpdated` and `chrome.webNavigation.onCommitted` listeners
- Load blocklist from storage on each navigation event
- Determine if the navigated URL matches any blocked entry (hostname or pattern match)
- Inject the content script if not already present
- Send a `BLOCK_PAGE` message with the relevant config to the content script

---

### Component 2: Content Script (`content.ts`)

**Purpose**: Receives block instructions from the background worker and mounts/unmounts the cat overlay on the current page.

**Interface**:
```typescript
interface ContentScript {
  onMessage(message: ExtensionMessage): void
  mountOverlay(config: BlockConfig): void
  unmountOverlay(): void
}
```

**Responsibilities**:
- Listen for `chrome.runtime.onMessage` events
- On `BLOCK_PAGE` message: call `mountOverlay(config)`
- On `UNBLOCK_PAGE` message: call `unmountOverlay()`
- Manage the Shadow DOM host element lifecycle

---

### Component 3: Cat Overlay (`overlay.ts`)

**Purpose**: Renders the animated cat character and the blocking UI layer inside an isolated Shadow DOM.

**Interface**:
```typescript
interface CatOverlay {
  mount(hostElement: HTMLElement, config: BlockConfig): void
  unmount(): void
  startAnimation(sequence: AnimationSequence): void
  stopAnimation(): void
  startCooldownTimer(seconds: number, onExpire: () => void): void
}
```

**Responsibilities**:
- Create a full-viewport overlay `<div>` with `position: fixed; z-index: 2147483647`
- Attach a Shadow DOM root to isolate styles
- Render the cat sprite animation using `requestAnimationFrame`
- Display the site name being blocked and a motivational message
- Optionally show a countdown timer if `cooldownSeconds > 0`
- Render a "Go Back" button that calls `history.back()`

---

### Component 4: Popup UI (`popup.ts`)

**Purpose**: Provides the user interface for managing the blocklist and toggling the extension on/off.

**Interface**:
```typescript
interface PopupController {
  initialize(): Promise<void>
  renderBlockList(entries: BlockEntry[]): void
  addEntry(url: string): Promise<void>
  removeEntry(id: string): Promise<void>
  toggleExtension(enabled: boolean): Promise<void>
}
```

**Responsibilities**:
- Load and display the current blocklist on popup open
- Validate and add new URLs to the blocklist
- Remove entries from the blocklist
- Toggle the global enabled/disabled state of the extension

---

### Component 5: Storage Service (`storage.ts`)

**Purpose**: Abstracts all reads and writes to `chrome.storage.sync`.

**Interface**:
```typescript
interface StorageService {
  getSettings(): Promise<Settings>
  saveSettings(settings: Settings): Promise<void>
  getBlockList(): Promise<BlockList>
  addToBlockList(entry: BlockEntry): Promise<void>
  removeFromBlockList(id: string): Promise<void>
  clearBlockList(): Promise<void>
}
```

---

## Data Models

### `BlockEntry`

Represents a single blocked site configuration.

```typescript
interface BlockEntry {
  id: string           // UUID, generated on creation
  hostname: string     // e.g. "twitter.com" — normalized, no protocol
  label: string        // Display name, e.g. "Twitter"
  createdAt: number    // Unix timestamp (ms)
  enabled: boolean     // Per-entry toggle
}
```

**Validation Rules**:
- `hostname` must be a valid hostname (no protocol, no path, no port)
- `hostname` must not be empty or a bare IP address
- `label` must be 1–64 characters
- `id` is auto-generated; never user-supplied

---

### `Settings`

Global extension configuration.

```typescript
interface Settings {
  enabled: boolean           // Master on/off switch
  cooldownSeconds: number    // 0 = no timer, >0 = auto-dismiss after N seconds
  catVariant: CatVariant     // Which cat character to show
  motivationalMessage: string // Custom message shown on overlay
}

type CatVariant = "tabby" | "tuxedo" | "orange" | "calico"
```

**Validation Rules**:
- `cooldownSeconds` must be 0 or a positive integer ≤ 3600
- `motivationalMessage` must be ≤ 200 characters

---

### `BlockList`

```typescript
type BlockList = BlockEntry[]
```

---

### `BlockConfig`

Passed from background worker to content script via message.

```typescript
interface BlockConfig {
  entry: BlockEntry
  settings: Settings
}
```

---

### `ExtensionMessage`

Union type for all inter-component messages.

```typescript
type ExtensionMessage =
  | { type: "BLOCK_PAGE"; config: BlockConfig }
  | { type: "UNBLOCK_PAGE" }
  | { type: "SETTINGS_UPDATED"; settings: Settings }
```

---

## Algorithmic Pseudocode

### Algorithm 1: URL Blocking Check

```pascal
ALGORITHM isBlocked(url, blockList)
INPUT:  url       : string  -- the full URL of the navigated page
        blockList : BlockEntry[]
OUTPUT: blocked   : boolean

PRECONDITIONS:
  - url is a non-empty string
  - blockList is a valid array (may be empty)

POSTCONDITIONS:
  - Returns true if and only if a matching enabled entry exists in blockList
  - Returns false if blockList is empty or no entry matches

BEGIN
  IF url IS NULL OR url IS EMPTY THEN
    RETURN false
  END IF

  parsedHostname ← extractHostname(url)

  IF parsedHostname IS NULL THEN
    RETURN false
  END IF

  FOR each entry IN blockList DO
    IF entry.enabled = true THEN
      IF hostnameMatches(parsedHostname, entry.hostname) THEN
        RETURN true
      END IF
    END IF
  END FOR

  RETURN false
END

LOOP INVARIANT:
  All entries examined so far did not match parsedHostname (or were disabled)
```

---

### Algorithm 2: Hostname Matching

```pascal
ALGORITHM hostnameMatches(candidate, pattern)
INPUT:  candidate : string  -- hostname from navigated URL, e.g. "www.twitter.com"
        pattern   : string  -- stored hostname, e.g. "twitter.com"
OUTPUT: matches   : boolean

PRECONDITIONS:
  - candidate and pattern are non-empty lowercase strings
  - Neither contains a protocol or path

POSTCONDITIONS:
  - Returns true if candidate equals pattern OR candidate ends with "." + pattern
  - This handles both exact matches and subdomain matches

BEGIN
  candidate ← toLowerCase(candidate)
  pattern   ← toLowerCase(pattern)

  IF candidate = pattern THEN
    RETURN true
  END IF

  IF candidate ENDS WITH ("." + pattern) THEN
    RETURN true
  END IF

  RETURN false
END
```

---

### Algorithm 3: Cat Sprite Animation Loop

```pascal
ALGORITHM runAnimationLoop(spriteSheet, frameCount, frameDuration, canvas)
INPUT:  spriteSheet   : ImageBitmap  -- bundled sprite sheet
        frameCount    : integer      -- total animation frames
        frameDuration : integer      -- ms per frame
        canvas        : HTMLCanvas
OUTPUT: animationId   : number       -- handle to cancel loop

PRECONDITIONS:
  - spriteSheet is loaded and valid
  - frameCount > 0
  - frameDuration > 0
  - canvas is mounted in the DOM

POSTCONDITIONS:
  - Animation runs continuously until cancelAnimationFrame(animationId) is called
  - Each frame renders the correct sprite slice onto canvas

BEGIN
  currentFrame ← 0
  lastFrameTime ← 0

  PROCEDURE tick(timestamp)
    elapsed ← timestamp - lastFrameTime

    IF elapsed >= frameDuration THEN
      drawFrame(canvas, spriteSheet, currentFrame)
      currentFrame ← (currentFrame + 1) MOD frameCount
      lastFrameTime ← timestamp
    END IF

    animationId ← requestAnimationFrame(tick)
  END PROCEDURE

  animationId ← requestAnimationFrame(tick)
  RETURN animationId
END

LOOP INVARIANT:
  0 ≤ currentFrame < frameCount at all times
```

---

### Algorithm 4: Cooldown Timer

```pascal
ALGORITHM startCooldownTimer(seconds, onExpire, renderCallback)
INPUT:  seconds        : integer   -- total countdown duration
        onExpire       : function  -- called when timer reaches 0
        renderCallback : function  -- called each second with remaining time

PRECONDITIONS:
  - seconds > 0
  - onExpire is a valid callable
  - renderCallback is a valid callable

POSTCONDITIONS:
  - renderCallback is called once per second with decreasing remaining time
  - onExpire is called exactly once when remaining = 0
  - Timer is cleared after expiry (no memory leak)

BEGIN
  remaining ← seconds

  intervalId ← setInterval(PROCEDURE
    remaining ← remaining - 1
    renderCallback(remaining)

    IF remaining <= 0 THEN
      clearInterval(intervalId)
      onExpire()
    END IF
  END PROCEDURE, 1000)

  RETURN intervalId
END
```

---

### Algorithm 5: URL Validation (Popup Input)

```pascal
ALGORITHM validateUrl(input)
INPUT:  input : string  -- raw user input from popup text field
OUTPUT: result : { valid: boolean, hostname: string | null, error: string | null }

PRECONDITIONS:
  - input is a string (may be empty)

POSTCONDITIONS:
  - If valid: result.valid = true, result.hostname is normalized lowercase hostname
  - If invalid: result.valid = false, result.error describes the problem

BEGIN
  trimmed ← trim(input)

  IF trimmed IS EMPTY THEN
    RETURN { valid: false, hostname: null, error: "URL cannot be empty" }
  END IF

  // Attempt to parse — prepend protocol if missing
  IF NOT (trimmed STARTS WITH "http://" OR trimmed STARTS WITH "https://") THEN
    trimmed ← "https://" + trimmed
  END IF

  TRY
    parsed ← new URL(trimmed)
    hostname ← toLowerCase(parsed.hostname)

    IF hostname IS EMPTY THEN
      RETURN { valid: false, hostname: null, error: "Could not extract hostname" }
    END IF

    IF hostname MATCHES IP_ADDRESS_PATTERN THEN
      RETURN { valid: false, hostname: null, error: "IP addresses are not supported" }
    END IF

    RETURN { valid: true, hostname: hostname, error: null }

  CATCH parseError
    RETURN { valid: false, hostname: null, error: "Invalid URL format" }
  END TRY
END
```

---

## Key Functions with Formal Specifications

### `isBlocked(url, blockList)`

```typescript
function isBlocked(url: string, blockList: BlockList): boolean
```

**Preconditions:**
- `url` is a non-empty string representing a fully-qualified URL
- `blockList` is a valid array (may be empty)

**Postconditions:**
- Returns `true` if and only if there exists an enabled `BlockEntry` in `blockList` whose hostname matches the hostname of `url`
- Returns `false` for any malformed URL
- Does not mutate `blockList`

---

### `mountOverlay(config)`

```typescript
function mountOverlay(config: BlockConfig): void
```

**Preconditions:**
- `document.body` exists (page has loaded sufficiently)
- No overlay is currently mounted (idempotent guard required)
- `config.entry` and `config.settings` are valid, non-null objects

**Postconditions:**
- A full-viewport overlay element is attached to `document.body`
- The overlay is rendered inside a Shadow DOM root
- The cat animation is running
- If `config.settings.cooldownSeconds > 0`, the countdown timer is started
- Page scroll is disabled (`document.body.style.overflow = "hidden"`)

---

### `unmountOverlay()`

```typescript
function unmountOverlay(): void
```

**Preconditions:**
- May be called even if no overlay is mounted (must be idempotent)

**Postconditions:**
- The overlay host element is removed from `document.body`
- The animation loop is cancelled (`cancelAnimationFrame`)
- Any active interval timers are cleared
- Page scroll is restored (`document.body.style.overflow = ""`)

---

### `addToBlockList(entry)`

```typescript
async function addToBlockList(entry: BlockEntry): Promise<void>
```

**Preconditions:**
- `entry.hostname` is a valid, normalized hostname
- `entry.id` is a unique UUID not already present in storage
- `entry.enabled` is a boolean

**Postconditions:**
- `entry` is appended to the stored `BlockList`
- Subsequent calls to `getBlockList()` include this entry
- No existing entries are modified

---

### `extractHostname(url)`

```typescript
function extractHostname(url: string): string | null
```

**Preconditions:**
- `url` is a string (may be malformed)

**Postconditions:**
- Returns the lowercase hostname if `url` is a valid URL with a hostname
- Returns `null` for any malformed or protocol-less URL that cannot be parsed

---

## Example Usage

### Background Worker: Handling Navigation

```typescript
chrome.webNavigation.onCommitted.addListener(async ({ tabId, url }) => {
  const { blockList, settings } = await storageService.getAll()

  if (!settings.enabled) return

  if (isBlocked(url, blockList)) {
    const entry = blockList.find(e => hostnameMatches(extractHostname(url)!, e.hostname))!
    await injectContentScript(tabId)
    await chrome.tabs.sendMessage(tabId, {
      type: "BLOCK_PAGE",
      config: { entry, settings }
    })
  }
})
```

### Content Script: Receiving Block Message

```typescript
chrome.runtime.onMessage.addListener((message: ExtensionMessage) => {
  if (message.type === "BLOCK_PAGE") {
    mountOverlay(message.config)
  } else if (message.type === "UNBLOCK_PAGE") {
    unmountOverlay()
  }
})
```

### Popup: Adding a Site to the Blocklist

```typescript
addButton.addEventListener("click", async () => {
  const input = urlInput.value
  const result = validateUrl(input)

  if (!result.valid) {
    showError(result.error!)
    return
  }

  const entry: BlockEntry = {
    id: crypto.randomUUID(),
    hostname: result.hostname!,
    label: result.hostname!,
    createdAt: Date.now(),
    enabled: true
  }

  await storageService.addToBlockList(entry)
  await renderBlockList()
})
```

### Overlay: Mounting with Cooldown

```typescript
function mountOverlay(config: BlockConfig): void {
  if (document.getElementById("social-detox-host")) return // idempotent guard

  const host = document.createElement("div")
  host.id = "social-detox-host"
  const shadow = host.attachShadow({ mode: "closed" })

  shadow.innerHTML = buildOverlayHTML(config)
  document.body.appendChild(host)
  document.body.style.overflow = "hidden"

  const animId = runAnimationLoop(catSprite, 8, 120, shadow.querySelector("canvas")!)

  if (config.settings.cooldownSeconds > 0) {
    startCooldownTimer(
      config.settings.cooldownSeconds,
      () => unmountOverlay(),
      (remaining) => updateTimerDisplay(shadow, remaining)
    )
  }
}
```

---

## Correctness Properties

1. **Blocking completeness**: For every navigation to a URL whose hostname matches an enabled blocklist entry, the cat overlay is mounted before the user can interact with the page content.

2. **No false positives**: For every navigation to a URL whose hostname does NOT match any enabled blocklist entry, no overlay is mounted.

3. **Idempotent mount**: Calling `mountOverlay` multiple times for the same tab results in exactly one overlay being present in the DOM.

4. **Clean unmount**: After `unmountOverlay` completes, no overlay elements, animation frames, or interval timers remain active.

5. **Subdomain coverage**: If `twitter.com` is blocked, navigating to `www.twitter.com`, `mobile.twitter.com`, or any other subdomain also triggers the overlay.

6. **Disabled entry bypass**: A `BlockEntry` with `enabled: false` never triggers the overlay, even if its hostname matches the navigated URL.

7. **Master switch**: When `settings.enabled = false`, no overlay is ever mounted regardless of the blocklist contents.

8. **Cooldown expiry**: If `cooldownSeconds > 0`, the overlay is automatically unmounted after exactly `cooldownSeconds` seconds, and `onExpire` is called exactly once.

9. **Storage consistency**: After `addToBlockList(entry)`, `getBlockList()` always returns a list containing `entry`. After `removeFromBlockList(entry.id)`, `getBlockList()` never returns a list containing `entry`.

10. **Style isolation**: The host page's CSS cannot affect the overlay's appearance because the overlay is rendered inside a closed Shadow DOM.

---

## Error Handling

### Scenario 1: Content Script Not Yet Injected

**Condition**: Background worker tries to `sendMessage` to a tab before the content script has loaded.
**Response**: Wrap `sendMessage` in a try/catch; on failure, call `chrome.scripting.executeScript` to inject the content script, then retry the message once.
**Recovery**: Single retry with exponential backoff (max 2 retries). If still failing, log a warning and skip blocking for that navigation.

---

### Scenario 2: Storage Read Failure

**Condition**: `chrome.storage.sync.get` rejects (e.g., quota exceeded, sync unavailable).
**Response**: Fall back to `chrome.storage.local` as a secondary store. If both fail, treat the blocklist as empty and log an error.
**Recovery**: Extension continues to function without blocking; user is not shown an error unless they open the popup.

---

### Scenario 3: Malformed URL in Navigation Event

**Condition**: `chrome.webNavigation.onCommitted` fires with a URL that cannot be parsed (e.g., `chrome://newtab`, `about:blank`, `data:` URIs).
**Response**: `extractHostname` returns `null`; `isBlocked` returns `false` immediately.
**Recovery**: No overlay is shown; no error is thrown.

---

### Scenario 4: Overlay Mount Fails (DOM Not Ready)

**Condition**: Content script fires before `document.body` exists.
**Response**: Defer mount using `document.addEventListener("DOMContentLoaded", ...)` or poll with a short `setTimeout`.
**Recovery**: Overlay mounts as soon as the DOM is ready; brief window where content is visible is acceptable.

---

### Scenario 5: Duplicate Blocklist Entry

**Condition**: User attempts to add a hostname that already exists in the blocklist.
**Response**: `addToBlockList` checks for existing entries with the same hostname before inserting.
**Recovery**: Show a user-friendly message in the popup: "This site is already blocked."

---

## Testing Strategy

### Unit Testing Approach

Test pure functions in isolation using **Vitest** (or Jest):

- `isBlocked(url, blockList)` — test with empty list, matching entries, disabled entries, subdomain variants, malformed URLs
- `hostnameMatches(candidate, pattern)` — test exact match, subdomain match, non-match, case insensitivity
- `validateUrl(input)` — test empty string, valid hostname, URL with protocol, IP address, garbage input
- `extractHostname(url)` — test valid URLs, `chrome://` URLs, `about:blank`, `data:` URIs

---

### Property-Based Testing Approach

Use **fast-check** to generate arbitrary inputs and verify invariants:

**Property Test Library**: fast-check

**Properties to test**:

1. `isBlocked` never returns `true` for an empty blocklist, regardless of URL
2. `hostnameMatches(x, x)` is always `true` for any valid hostname `x`
3. `hostnameMatches` is not symmetric: `hostnameMatches("sub.x.com", "x.com")` is `true` but `hostnameMatches("x.com", "sub.x.com")` is `false`
4. `validateUrl` always returns `valid: false` for empty strings
5. After `addToBlockList(entry)` then `getBlockList()`, the result always contains `entry`
6. After `removeFromBlockList(id)` then `getBlockList()`, the result never contains an entry with that `id`

---

### Integration Testing Approach

Use **Playwright** with the `playwright-crx` extension testing utilities:

- Load the unpacked extension in a Chromium browser instance
- Navigate to a blocked URL and assert the overlay is present in the DOM
- Navigate to an unblocked URL and assert no overlay is present
- Add a site via the popup and verify subsequent navigation triggers the overlay
- Toggle the master switch off and verify no overlay appears on blocked sites

---

## Performance Considerations

- **Navigation listener overhead**: The `onCommitted` listener runs on every navigation. The blocklist lookup is O(n) where n is the number of blocked entries. For typical use (< 50 entries), this is negligible. If needed, a `Set<string>` of hostnames can reduce lookup to O(1).
- **Animation performance**: The sprite animation uses `requestAnimationFrame` and only redraws when a frame boundary is crossed, minimizing CPU usage.
- **Storage reads**: Blocklist is read on every navigation event. Consider caching it in the background worker's memory and invalidating on `chrome.storage.onChanged` events to avoid repeated async reads.
- **Shadow DOM creation**: Creating the Shadow DOM and injecting HTML is a one-time cost per blocked navigation. No performance concern.

---

## Security Considerations

- **Content Security Policy**: The overlay uses only bundled assets (no remote URLs). All images are base64-encoded inline. No `eval` or dynamic script execution.
- **Shadow DOM isolation**: The `mode: "closed"` Shadow DOM prevents the host page's JavaScript from accessing or manipulating the overlay.
- **Input sanitization**: User-supplied URLs are parsed through the `URL` constructor and only the `hostname` property is stored — no raw user strings are ever injected into the DOM.
- **Permissions**: The extension requests only the minimum required permissions: `storage`, `tabs`, `webNavigation`, `scripting`. No `<all_urls>` host permission is needed beyond what `scripting` requires for injection.
- **No remote code execution**: The extension never fetches or executes remote scripts. All logic is bundled at install time.

---

## Dependencies

| Dependency | Purpose | Version |
|---|---|---|
| TypeScript | Type-safe development | ^5.x |
| Vite + CRXJS | Extension bundling with HMR | ^2.x |
| fast-check | Property-based testing | ^3.x |
| Vitest | Unit test runner | ^1.x |
| Playwright + playwright-crx | Integration/E2E testing | ^1.x |
| webextension-polyfill | Cross-browser API compatibility | ^0.10.x |

No runtime dependencies are loaded from a CDN. All dependencies are bundled into the extension package.
