# Implementation Plan: Desktop App Blocker

## Overview

This implementation plan breaks down the Desktop App Blocker Electron application into discrete, implementable tasks. The application monitors running Windows processes, terminates blocked applications, and displays an angry cat overlay with a 4-step disable challenge system. The implementation follows a layered approach: core infrastructure → main process components → renderer UI → integration → testing → deployment.

## Tasks

- [x] 1. Project setup and core infrastructure
  - [x] 1.1 Initialize Electron project with TypeScript
    - Create package.json with Electron, TypeScript, and build dependencies
    - Configure TypeScript (tsconfig.json) for main and renderer processes
    - Set up build scripts for development and production
    - Configure Electron Forge or electron-builder for packaging
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5_
  
  - [x] 1.2 Create project directory structure
    - Create src/main/ directory for main process code
    - Create src/renderer/ directory with overlay/, settings/, and shared/ subdirectories
    - Create src/preload/ directory for preload scripts
    - Create assets/ directory for icons and resources
    - Set up build output directories (dist/, build/)
    - _Requirements: 17.4_
  
  - [x] 1.3 Implement shared type definitions
    - Create src/types.ts with BlocklistEntry, Settings, ProcessInfo interfaces
    - Create src/renderer/shared/ipc-types.ts for IPC message type definitions
    - Define IPC channel names as constants
    - _Requirements: 13.1, 13.2_

- [ ] 2. Implement platform-specific process operations
  - [x] 2.1 Create process operations type definitions
    - Create src/main/process-operations/types.ts
    - Define ProcessInfo interface (name, pid)
    - Define ProcessOperations interface (enumerate, terminate methods)
    - _Requirements: 1.2, 1.3, 3.1, 3.2, 18.1_
  
  - [ ] 2.2 Implement Windows process operations
    - Create src/main/process-operations/windows.ts
    - Implement WindowsProcessOperations class with enumerate() using tasklist command
    - Implement terminate() method using taskkill command
    - Parse CSV output from tasklist into ProcessInfo array
    - Handle errors gracefully with logging
    - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.2, 3.3, 3.4, 17.2, 17.3_
  
  - [ ]* 2.3 Write unit tests for Windows process operations
    - Test enumerate() parsing with mock tasklist output
    - Test terminate() command construction
    - Test error handling for failed process operations
    - _Requirements: 16.1, 16.2_
  
  - [x] 2.4 Create platform detection module
    - Create src/main/process-operations/index.ts
    - Implement getProcessOperations() factory function
    - Detect platform using process.platform
    - Return WindowsProcessOperations for win32
    - Throw descriptive errors for unsupported platforms (macOS, Linux)
    - _Requirements: 18.1, 18.4_

- [ ] 3. Implement storage manager
  - [ ] 3.1 Create storage manager with JSON persistence
    - Create src/main/storage-manager.ts
    - Implement StorageManager class with load(), save(), getSettings() methods
    - Use app.getPath('userData') for settings file location
    - Define DEFAULT_SETTINGS with sensible defaults
    - Handle missing file by creating defaults
    - Handle corrupted JSON by logging warning and using defaults
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 16.4, 17.4_
  
  - [ ] 3.2 Implement blocklist management methods
    - Implement addBlocklistEntry() with duplicate detection
    - Implement removeBlocklistEntry() by ID
    - Implement toggleBlocklistEntry() to enable/disable entries
    - Generate unique IDs using timestamp + random string
    - Save immediately after each modification
    - _Requirements: 9.3, 9.4, 9.5, 9.6, 9.7, 9.8_
  
  - [ ]* 3.3 Write unit tests for storage manager
    - Test load() with missing file (creates defaults)
    - Test load() with corrupted JSON (uses defaults)
    - Test save() writes valid JSON
    - Test addBlocklistEntry() prevents duplicates
    - Test removeBlocklistEntry() removes correct entry
    - Mock fs/promises for isolated testing
    - _Requirements: 13.5, 16.4_

- [ ] 4. Checkpoint - Core infrastructure complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement process monitor
  - [ ] 5.1 Create process monitor class structure
    - Create src/main/process-monitor.ts
    - Implement ProcessMonitor class with start(), stop(), scan() methods
    - Set up 1-second interval timer for scanning
    - Implement cooldown tracking (cooldownExpiresAt timestamp)
    - Implement master switch state tracking (isEnabled flag)
    - _Requirements: 1.1, 1.4, 10.3, 10.4, 15.2, 15.3_
  
  - [ ] 5.2 Implement process scanning and matching logic
    - Implement scan() method to enumerate processes and check blocklist
    - Implement findMatches() to match processes against executable patterns
    - Implement patternToRegex() for wildcard pattern conversion (case-insensitive)
    - Support exact matching (e.g., "WhatsApp.exe")
    - Support wildcard matching (e.g., "game*.exe")
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [ ] 5.3 Implement process termination and overlay display
    - Implement blockProcesses() to terminate all matching processes
    - Retry termination once after 500ms on failure
    - Show error notification if termination fails after retry
    - Call windowManager.showBlockOverlay() after termination
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 16.2_
  
  - [ ] 5.4 Implement cooldown management
    - Implement startCooldown() to set cooldown expiration timestamp
    - Implement endCooldown() to clear cooldown
    - Implement isInCooldown() to check if cooldown is active
    - Skip blocking during cooldown period
    - _Requirements: 15.2, 15.3, 15.4_
  
  - [ ]* 5.5 Write unit tests for process monitor
    - Test pattern matching (exact and wildcard)
    - Test cooldown logic (start, check, end)
    - Test master switch state handling
    - Mock ProcessOperations, StorageManager, WindowManager
    - _Requirements: 1.5, 2.6, 16.1_

- [ ] 6. Implement window manager
  - [ ] 6.1 Create window manager class
    - Create src/main/window-manager.ts
    - Implement WindowManager class with showBlockOverlay(), closeBlockOverlay(), showSettings() methods
    - Track overlay and settings window instances
    - _Requirements: 4.1, 9.1, 11.4_
  
  - [ ] 6.2 Implement block overlay window
    - Implement showBlockOverlay() to create full-screen BrowserWindow
    - Configure window: fullscreen, alwaysOnTop, frame: false, closable: false
    - Set always-on-top level to 'screen-saver' for maximum priority
    - Load overlay HTML from renderer/overlay/index.html
    - Send blocked app name via IPC after window loads
    - Reuse existing overlay window if already open
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_
  
  - [ ] 6.3 Implement settings window
    - Implement showSettings() to create resizable BrowserWindow (800x600)
    - Configure context isolation and preload script
    - Prevent close (hide instead) to minimize to tray
    - Focus existing window if already open
    - _Requirements: 9.1, 9.2, 11.6_
  
  - [ ] 6.4 Implement error notifications
    - Implement showErrorNotification() using Electron Notification API
    - Set urgency to 'critical' for error notifications
    - _Requirements: 16.2_

- [ ] 7. Implement system tray manager
  - [ ] 7.1 Create tray manager with icon and menu
    - Create src/main/tray-manager.ts
    - Implement TrayManager class with create(), updateMenu(), setTooltip() methods
    - Load icon from assets/icons/icon.ico
    - Create context menu with "Open Settings", "Enable/Disable Blocking", "Quit"
    - Handle double-click to open settings
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_
  
  - [ ] 7.2 Implement dynamic menu updates
    - Update menu label based on master switch state
    - Implement updateMenu() to rebuild context menu
    - Call updateMenu() when master switch changes
    - _Requirements: 10.1, 10.2_
  
  - [ ] 7.3 Implement cooldown tooltip display
    - Implement setTooltip() to update tray icon tooltip
    - Display remaining cooldown time in tooltip
    - _Requirements: 15.5_

- [ ] 8. Implement startup manager
  - [ ] 8.1 Create startup manager for Windows auto-start
    - Create src/main/startup-manager.ts
    - Implement StartupManager class with enable(), disable(), isEnabled() methods
    - Use app.setLoginItemSettings() for Windows registry integration
    - Configure openAsHidden: true to start minimized to tray
    - Check platform and warn if not Windows
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 17.1, 17.2, 18.4_

- [ ] 9. Checkpoint - Main process components complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Implement main process entry point and IPC handlers
  - [ ] 10.1 Create main process initialization
    - Create src/main/index.ts
    - Implement DesktopAppBlocker class to coordinate all managers
    - Initialize StorageManager, WindowManager, StartupManager, TrayManager
    - Initialize ProcessMonitor with dependencies
    - Load settings and apply startup configuration
    - Start process monitoring if master switch enabled
    - _Requirements: 10.4, 10.5, 10.6, 12.5_
  
  - [ ] 10.2 Implement IPC handlers for settings management
    - Handle 'save-settings' to update and persist settings
    - Handle 'add-blocklist-entry' to add new blocked app
    - Handle 'remove-blocklist-entry' to remove blocked app
    - Handle 'toggle-master-switch' to enable/disable blocking
    - Handle 'manually-reenable' to end cooldown early
    - Send 'settings-loaded' to renderer when settings window opens
    - _Requirements: 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 10.1, 10.2, 10.3, 15.6_
  
  - [ ] 10.3 Implement IPC handlers for disable challenge
    - Handle 'disable-challenge-completed' to start cooldown period
    - Handle 'disable-challenge-cancelled' to close overlay without disabling
    - Close block overlay on challenge completion
    - Update tray menu after master switch changes
    - _Requirements: 5.6, 6.6, 7.6, 8.6, 15.2_
  
  - [ ] 10.4 Implement application lifecycle handlers
    - Handle app 'ready' event to initialize application
    - Handle app 'window-all-closed' to prevent quit (keep tray running)
    - Handle app 'before-quit' to clean up resources
    - Stop process monitor on quit
    - Destroy windows and tray on quit
    - _Requirements: 11.5, 20.5_

- [ ] 11. Implement block overlay renderer
  - [ ] 11.1 Create block overlay HTML structure
    - Create src/renderer/overlay/index.html
    - Add container for angry cat animation
    - Add heading for blocked app name
    - Add motivational message text
    - Add "Disable Blocking" and "Go Back" buttons
    - Add container for disable challenge modal
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_
  
  - [ ] 11.2 Create block overlay styles
    - Create src/renderer/overlay/styles.css
    - Style full-screen overlay with dark background
    - Style cat animation container (centered, large)
    - Style buttons with consistent design language from browser extension
    - Match color scheme and typography from browser extension
    - _Requirements: 4.2, 19.1, 19.2_
  
  - [ ] 11.3 Implement block overlay logic
    - Create src/renderer/overlay/index.ts
    - Listen for 'blocked-app-name' IPC message to display app name
    - Handle "Go Back" button click to send 'disable-challenge-cancelled' IPC
    - Handle "Disable Blocking" button click to show challenge modal
    - _Requirements: 4.4, 4.7, 5.1_
  
  - [ ] 11.4 Create preload script for overlay
    - Create src/preload/overlay.ts
    - Expose safe IPC methods via contextBridge
    - Expose onBlockedAppName(), sendChallengeCompleted(), sendChallengeCancelled()
    - _Requirements: 4.1_

- [ ] 12. Copy and adapt disable challenge components from browser extension
  - [ ] 12.1 Copy disable challenge shared code
    - Copy src/disable-protection/ directory from social-detox extension
    - Copy challenge-modal.ts, challenge-session.ts, otp-service.ts, types.ts
    - Copy steps/ directory (reason-step.ts, math-step.ts, breathing-step.ts, otp-step.ts)
    - Copy styles.css for challenge modal
    - Place in src/renderer/shared/disable-challenge/
    - _Requirements: 5.1, 6.1, 7.1, 8.1_
  
  - [ ] 12.2 Adapt challenge components for Electron IPC
    - Update challenge-modal.ts to use Electron IPC instead of Chrome extension APIs
    - Update otp-service.ts to use Electron IPC for email sending
    - Remove browser extension-specific imports (chrome.storage, chrome.runtime)
    - Update event handlers to use window.electronAPI exposed by preload
    - _Requirements: 5.1, 6.1, 7.1, 8.1_
  
  - [ ] 12.3 Integrate challenge modal into overlay
    - Import ChallengeModal into overlay/index.ts
    - Initialize ChallengeModal with onComplete and onCancel callbacks
    - Show modal when "Disable Blocking" button clicked
    - Send IPC messages on challenge completion/cancellation
    - _Requirements: 5.1, 5.6, 6.1, 6.6, 7.1, 7.5, 8.1, 8.7_
  
  - [ ]* 12.4 Write integration tests for challenge flow
    - Test challenge modal displays all 4 steps in sequence
    - Test reason step validation (min 10 chars, lie detection)
    - Test math step generates and validates problems
    - Test breathing step completes animation
    - Test OTP step (if email configured) or skips (if no email)
    - Mock IPC communication
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

- [ ] 13. Copy and adapt cat character from browser extension
  - [ ] 13.1 Copy cat animation assets
    - Copy icons/cat-animated.gif from social-detox extension
    - Place in assets/icons/cat-angry.gif
    - _Requirements: 19.1_
  
  - [ ] 13.2 Implement cat character rendering
    - Create src/renderer/shared/cat-character.ts (or reuse from extension)
    - Render animated cat GIF in overlay
    - Ensure cat animation matches browser extension appearance
    - _Requirements: 4.3, 19.1_

- [ ] 14. Checkpoint - Overlay and challenge system complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 15. Implement settings window renderer
  - [ ] 15.1 Create settings window HTML structure
    - Create src/renderer/settings/index.html
    - Add master switch toggle
    - Add blocklist table with columns: Label, Executable, Enabled, Actions
    - Add "Add Application" form (label input, executable input, submit button)
    - Add email configuration input field
    - Add cooldown duration dropdown (5min, 15min, 30min, 1hr, Manual)
    - Add "Start on Windows startup" checkbox
    - _Requirements: 9.1, 9.2, 9.3, 10.1, 10.2, 12.1, 14.1, 15.1_
  
  - [ ] 15.2 Create settings window styles
    - Create src/renderer/settings/styles.css
    - Style settings form with consistent design language
    - Style blocklist table with hover effects
    - Style toggle switches and buttons
    - Match browser extension design language
    - _Requirements: 19.4_
  
  - [ ] 15.3 Implement settings window logic
    - Create src/renderer/settings/index.ts
    - Load settings from main process on window open
    - Handle master switch toggle (send IPC to main)
    - Handle add application form submission (validate inputs, send IPC)
    - Handle remove application button clicks (send IPC)
    - Handle toggle enabled checkbox (send IPC)
    - Handle email input changes (send IPC)
    - Handle cooldown duration changes (send IPC)
    - Handle startup checkbox changes (send IPC)
    - Display validation errors for invalid inputs
    - _Requirements: 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 10.1, 10.2, 12.2, 14.1, 14.2, 14.3, 14.4, 14.5, 15.1_
  
  - [ ] 15.4 Create preload script for settings
    - Create src/preload/settings.ts
    - Expose safe IPC methods via contextBridge
    - Expose getSettings(), saveSettings(), addBlocklistEntry(), removeBlocklistEntry(), toggleMasterSwitch()
    - _Requirements: 9.1_
  
  - [ ]* 15.5 Write integration tests for settings window
    - Test settings load and display correctly
    - Test add application validates inputs
    - Test remove application updates blocklist
    - Test toggle enabled updates entry state
    - Test master switch toggle sends IPC
    - Mock IPC communication
    - _Requirements: 9.3, 9.4, 9.5, 9.6, 9.7, 9.8_

- [ ] 16. Implement email service for OTP delivery
  - [ ] 16.1 Configure EmailJS integration
    - Add EmailJS SDK to dependencies
    - Create email template for OTP delivery (reuse from browser extension)
    - Store EmailJS configuration (serviceId, templateId, publicKey) in settings
    - _Requirements: 8.2, 8.3, 14.4_
  
  - [ ] 16.2 Implement OTP email sending in main process
    - Add IPC handler for 'send-otp-email' in main process
    - Use EmailJS to send OTP to configured email address
    - Return success/failure status to renderer
    - Handle email sending errors gracefully
    - _Requirements: 8.2, 8.3, 16.3_
  
  - [ ] 16.3 Update OTP step to handle email errors
    - Display error message if email sending fails
    - Provide "Retry" button to resend OTP
    - Provide "Skip" button if email repeatedly fails
    - _Requirements: 8.3, 16.3_

- [ ] 17. Create application icons and assets
  - [ ] 17.1 Create system tray icon
    - Create assets/icons/icon.ico (16x16, 32x32, 48x48 sizes)
    - Use cat character theme consistent with browser extension
    - _Requirements: 11.1, 19.5_
  
  - [ ] 17.2 Create application icon for Windows
    - Create app icon for taskbar and window title bars
    - Include in Electron build configuration
    - _Requirements: 17.1_

- [ ] 18. Implement error handling and logging
  - [ ] 18.1 Set up logging infrastructure
    - Create src/main/logger.ts for centralized logging
    - Log to console and to file in user data directory
    - Include timestamps and log levels (info, warn, error)
    - _Requirements: 16.5_
  
  - [ ] 18.2 Add error handling throughout application
    - Wrap all async operations in try-catch blocks
    - Log errors with context information
    - Display user-friendly error messages via notifications
    - Ensure application continues running after non-critical errors
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_

- [ ] 19. Checkpoint - Full application functional
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 20. Performance optimization and resource management
  - [ ] 20.1 Optimize process monitoring performance
    - Profile process enumeration time
    - Ensure scan completes within 100ms
    - Optimize regex matching for large process lists
    - _Requirements: 20.1, 20.2, 20.3_
  
  - [ ] 20.2 Optimize overlay rendering
    - Ensure overlay renders at 60 FPS
    - Optimize cat animation performance
    - Use hardware acceleration for rendering
    - _Requirements: 20.4_
  
  - [ ] 20.3 Implement resource cleanup
    - Clear all timers on application quit
    - Close all windows properly
    - Release file handles
    - Destroy tray icon
    - _Requirements: 20.5_
  
  - [ ]* 20.4 Write performance tests
    - Test process enumeration completes within 100ms
    - Test memory usage stays below 50MB
    - Test CPU usage stays below 1% during idle monitoring
    - _Requirements: 20.1, 20.2, 20.3_

- [ ] 21. Build and packaging configuration
  - [ ] 21.1 Configure Electron builder for Windows
    - Configure electron-builder in package.json
    - Set up Windows target (nsis installer)
    - Configure app metadata (name, version, description)
    - Include assets and icons in build
    - _Requirements: 17.1, 17.2_
  
  - [ ] 21.2 Create build scripts
    - Add npm scripts for development (dev, start)
    - Add npm scripts for production build (build, package)
    - Configure TypeScript compilation for main and renderer
    - Set up file copying for assets and HTML files
    - _Requirements: 17.1_
  
  - [ ] 21.3 Test packaged application
    - Build Windows installer
    - Install on clean Windows machine
    - Test all functionality in packaged app
    - Verify startup registration works
    - Verify system tray integration works
    - _Requirements: 12.1, 12.2, 12.3, 17.1, 17.2_

- [ ] 22. Documentation and deployment
  - [ ] 22.1 Create user documentation
    - Write README.md with installation instructions
    - Document how to add applications to blocklist
    - Document how to configure email for OTP
    - Document how to enable/disable blocking
    - Document troubleshooting common issues
    - _Requirements: 9.1, 9.2, 9.3, 14.1, 14.2_
  
  - [ ] 22.2 Create developer documentation
    - Document project structure and architecture
    - Document build and development workflow
    - Document how to add support for new platforms (macOS, Linux)
    - Document IPC message protocol
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5_

- [ ] 23. Final checkpoint - Application ready for release
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation throughout implementation
- The disable challenge system is reused from the browser extension with minimal adaptation
- The cat character and design language maintain consistency with the browser extension
- Platform-specific code is abstracted to enable future macOS/Linux support
- Testing focuses on unit tests with mocks and integration tests rather than property-based tests (as recommended in design)
- The implementation prioritizes Windows support first, with clear extension points for other platforms

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3", "2.1"] },
    { "id": 2, "tasks": ["2.2", "2.4", "3.1"] },
    { "id": 3, "tasks": ["2.3", "3.2", "5.1"] },
    { "id": 4, "tasks": ["3.3", "5.2", "6.1", "8.1"] },
    { "id": 5, "tasks": ["5.3", "5.4", "6.2", "6.3", "7.1"] },
    { "id": 6, "tasks": ["5.5", "6.4", "7.2", "7.3"] },
    { "id": 7, "tasks": ["10.1", "11.1", "13.1", "17.1"] },
    { "id": 8, "tasks": ["10.2", "10.3", "11.2", "11.3", "13.2", "15.1", "17.2"] },
    { "id": 9, "tasks": ["10.4", "11.4", "12.1", "15.2", "18.1"] },
    { "id": 10, "tasks": ["12.2", "15.3", "16.1", "18.2"] },
    { "id": 11, "tasks": ["12.3", "15.4", "16.2"] },
    { "id": 12, "tasks": ["12.4", "15.5", "16.3", "20.1"] },
    { "id": 13, "tasks": ["20.2", "20.3", "21.1"] },
    { "id": 14, "tasks": ["20.4", "21.2"] },
    { "id": 15, "tasks": ["21.3", "22.1"] },
    { "id": 16, "tasks": ["22.2"] }
  ]
}
```
