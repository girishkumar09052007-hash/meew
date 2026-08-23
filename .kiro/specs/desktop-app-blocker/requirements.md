# Requirements Document: Desktop App Blocker

## Introduction

Desktop App Blocker (Phase 2 of Social Detox) is an Electron-based desktop application that monitors running processes on Windows and blocks distracting desktop applications (WhatsApp, Telegram, games, etc.) by terminating them and displaying an angry cat overlay. The blocker uses the same 4-step disable challenge system as the browser extension (reason, math, breathing, OTP) to help users maintain focus.

## Glossary

- **Desktop_App_Blocker**: The Electron application that monitors and blocks desktop applications
- **Process_Monitor**: The component that continuously scans running processes
- **Block_Overlay**: The full-screen angry cat window displayed when a blocked app is detected
- **Disable_Challenge**: The 4-step verification process (reason, math, breathing, OTP) required to disable blocking
- **App_Entry**: A configuration entry representing a blocked desktop application
- **Blocklist**: The collection of all App_Entry items configured by the user
- **Master_Switch**: The global on/off toggle for the entire blocking system

## Requirements

### Requirement 1: Process Monitoring

**User Story:** As a user, I want the Desktop_App_Blocker to continuously monitor running processes, so that blocked applications are detected immediately when launched.

#### Acceptance Criteria

1. WHEN the Desktop_App_Blocker starts, THE Process_Monitor SHALL begin scanning running processes every 1 second
2. THE Process_Monitor SHALL retrieve the list of running processes using Node.js child_process or native OS APIs
3. THE Process_Monitor SHALL extract the executable name and process ID for each running process
4. WHEN the Master_Switch is disabled, THE Process_Monitor SHALL continue monitoring but SHALL NOT trigger blocking actions
5. THE Process_Monitor SHALL handle process enumeration errors gracefully by logging the error and continuing to monitor

### Requirement 2: Application Blocking Detection

**User Story:** As a user, I want blocked applications to be detected based on their executable names, so that I can block specific apps like WhatsApp or Telegram.

#### Acceptance Criteria

1. WHEN a running process matches an enabled App_Entry executable name, THE Desktop_App_Blocker SHALL classify it as a blocked application
2. THE Desktop_App_Blocker SHALL perform case-insensitive matching between process executable names and App_Entry executable names
3. THE Desktop_App_Blocker SHALL support exact matching (e.g., "WhatsApp.exe" matches "WhatsApp.exe")
4. THE Desktop_App_Blocker SHALL support wildcard matching (e.g., "game*.exe" matches "game1.exe", "game2.exe")
5. WHEN an App_Entry has enabled set to false, THE Desktop_App_Blocker SHALL NOT classify matching processes as blocked
6. WHEN the Master_Switch is disabled, THE Desktop_App_Blocker SHALL NOT classify any process as blocked

### Requirement 3: Application Termination

**User Story:** As a user, I want blocked applications to be immediately terminated when detected, so that I cannot use them during focus time.

#### Acceptance Criteria

1. WHEN a blocked application is detected, THE Desktop_App_Blocker SHALL terminate the process using the process ID
2. THE Desktop_App_Blocker SHALL use Node.js process.kill() or Windows taskkill command to terminate processes
3. WHEN process termination fails, THE Desktop_App_Blocker SHALL retry termination once after 500ms
4. IF process termination fails after retry, THEN THE Desktop_App_Blocker SHALL log an error and display a notification to the user
5. THE Desktop_App_Blocker SHALL terminate all matching processes if multiple instances are running

### Requirement 4: Block Overlay Display

**User Story:** As a user, I want to see an angry cat overlay when a blocked app is terminated, so that I am reminded why the app was blocked.

#### Acceptance Criteria

1. WHEN a blocked application is terminated, THE Desktop_App_Blocker SHALL display the Block_Overlay within 200ms
2. THE Block_Overlay SHALL be a full-screen, always-on-top Electron window that covers all other windows
3. THE Block_Overlay SHALL display an animated angry cat character
4. THE Block_Overlay SHALL display the name of the blocked application
5. THE Block_Overlay SHALL display a motivational message encouraging focus
6. THE Block_Overlay SHALL include a "Disable Blocking" button that initiates the Disable_Challenge
7. THE Block_Overlay SHALL include a "Go Back" button that closes the overlay without disabling blocking
8. THE Block_Overlay SHALL prevent user interaction with other windows while displayed

### Requirement 5: Disable Challenge - Reason Step

**User Story:** As a user, I want to provide a reason before disabling blocking, so that I reflect on why I want to access the blocked app.

#### Acceptance Criteria

1. WHEN the user clicks "Disable Blocking", THE Desktop_App_Blocker SHALL display the reason step as the first challenge
2. THE Desktop_App_Blocker SHALL present a text input field with the prompt "Why do you need to disable blocking?"
3. THE Desktop_App_Blocker SHALL require the user to enter at least 10 characters
4. THE Desktop_App_Blocker SHALL detect common lies or evasive answers (e.g., "asdfasdf", "I need it", "work")
5. WHEN a lie is detected, THE Desktop_App_Blocker SHALL display a warning message and require a different answer
6. WHEN a valid reason is provided, THE Desktop_App_Blocker SHALL proceed to the math step

### Requirement 6: Disable Challenge - Math Step

**User Story:** As a user, I want to solve a math problem before disabling blocking, so that I have time to reconsider my decision.

#### Acceptance Criteria

1. WHEN the reason step is completed, THE Desktop_App_Blocker SHALL display the math step as the second challenge
2. THE Desktop_App_Blocker SHALL generate a random arithmetic problem (addition, subtraction, or multiplication) with operands between 10 and 50
3. THE Desktop_App_Blocker SHALL display the math problem and a numeric input field
4. WHEN the user submits an incorrect answer, THE Desktop_App_Blocker SHALL display an error message and allow retry
5. WHEN the user submits the correct answer, THE Desktop_App_Blocker SHALL proceed to the breathing step

### Requirement 7: Disable Challenge - Breathing Step

**User Story:** As a user, I want to complete a breathing exercise before disabling blocking, so that I can calm down and make a mindful decision.

#### Acceptance Criteria

1. WHEN the math step is completed, THE Desktop_App_Blocker SHALL display the breathing step as the third challenge
2. THE Desktop_App_Blocker SHALL display a visual breathing animation (expanding/contracting circle)
3. THE Desktop_App_Blocker SHALL guide the user through one breathing cycle: 4 seconds inhale, 4 seconds hold, 4 seconds exhale
4. THE Desktop_App_Blocker SHALL display text instructions synchronized with the animation ("Breathe in", "Hold", "Breathe out")
5. WHEN the breathing cycle completes, THE Desktop_App_Blocker SHALL automatically proceed to the OTP step

### Requirement 8: Disable Challenge - OTP Step

**User Story:** As a user, I want to enter a one-time password before disabling blocking, so that there is a final barrier to impulsive decisions.

#### Acceptance Criteria

1. WHEN the breathing step is completed, THE Desktop_App_Blocker SHALL display the OTP step as the fourth challenge
2. THE Desktop_App_Blocker SHALL generate a 6-digit numeric OTP
3. THE Desktop_App_Blocker SHALL send the OTP to the user's configured email address
4. THE Desktop_App_Blocker SHALL display an input field for the user to enter the OTP
5. WHEN the user submits an incorrect OTP, THE Desktop_App_Blocker SHALL display an error message and allow retry
6. WHEN the user submits the correct OTP, THE Desktop_App_Blocker SHALL disable blocking for the configured cooldown period
7. THE Desktop_App_Blocker SHALL close the Block_Overlay after successful OTP verification

### Requirement 9: Blocklist Management

**User Story:** As a user, I want to add and remove applications from the blocklist, so that I can customize which apps are blocked.

#### Acceptance Criteria

1. THE Desktop_App_Blocker SHALL provide a settings window accessible from the system tray icon
2. THE Desktop_App_Blocker SHALL display the current Blocklist in the settings window
3. THE Desktop_App_Blocker SHALL allow the user to add a new App_Entry by providing an executable name and label
4. WHEN adding an App_Entry, THE Desktop_App_Blocker SHALL validate that the executable name is not empty and does not contain invalid path characters
5. THE Desktop_App_Blocker SHALL prevent adding duplicate executable names to the Blocklist
6. THE Desktop_App_Blocker SHALL allow the user to remove any App_Entry from the Blocklist
7. THE Desktop_App_Blocker SHALL allow the user to toggle the enabled state of any App_Entry
8. THE Desktop_App_Blocker SHALL persist Blocklist changes to local storage immediately

### Requirement 10: Master Switch

**User Story:** As a user, I want a master on/off switch, so that I can temporarily disable all blocking without removing apps from the blocklist.

#### Acceptance Criteria

1. THE Desktop_App_Blocker SHALL provide a Master_Switch toggle in the system tray menu
2. THE Desktop_App_Blocker SHALL provide a Master_Switch toggle in the settings window
3. WHEN the Master_Switch is disabled, THE Desktop_App_Blocker SHALL NOT terminate any processes or display the Block_Overlay
4. WHEN the Master_Switch is enabled, THE Desktop_App_Blocker SHALL resume monitoring and blocking according to the Blocklist
5. THE Desktop_App_Blocker SHALL persist the Master_Switch state to local storage
6. THE Desktop_App_Blocker SHALL restore the Master_Switch state when the application restarts

### Requirement 11: System Tray Integration

**User Story:** As a user, I want the Desktop_App_Blocker to run in the system tray, so that it doesn't clutter my taskbar.

#### Acceptance Criteria

1. WHEN the Desktop_App_Blocker starts, THE Desktop_App_Blocker SHALL create a system tray icon
2. THE Desktop_App_Blocker SHALL display a context menu when the user right-clicks the system tray icon
3. THE system tray context menu SHALL include options: "Open Settings", "Enable/Disable Blocking", "Quit"
4. WHEN the user clicks "Open Settings", THE Desktop_App_Blocker SHALL display the settings window
5. WHEN the user clicks "Quit", THE Desktop_App_Blocker SHALL stop the Process_Monitor and exit the application
6. THE Desktop_App_Blocker SHALL minimize to the system tray instead of closing when the settings window is closed

### Requirement 12: Startup Behavior

**User Story:** As a user, I want the Desktop_App_Blocker to start automatically when Windows starts, so that I don't forget to enable it.

#### Acceptance Criteria

1. THE Desktop_App_Blocker SHALL provide an option in settings to "Start on Windows startup"
2. WHEN "Start on Windows startup" is enabled, THE Desktop_App_Blocker SHALL register itself in the Windows startup registry
3. WHEN "Start on Windows startup" is disabled, THE Desktop_App_Blocker SHALL remove itself from the Windows startup registry
4. WHEN the Desktop_App_Blocker starts automatically, THE Desktop_App_Blocker SHALL start minimized to the system tray
5. THE Desktop_App_Blocker SHALL restore the Master_Switch state from the previous session on startup

### Requirement 13: Data Persistence

**User Story:** As a user, I want my blocklist and settings to be saved, so that they persist across application restarts.

#### Acceptance Criteria

1. THE Desktop_App_Blocker SHALL store the Blocklist in a local JSON file in the user's application data directory
2. THE Desktop_App_Blocker SHALL store settings (Master_Switch state, email address, cooldown duration, startup preference) in the same JSON file
3. WHEN the Desktop_App_Blocker starts, THE Desktop_App_Blocker SHALL load the Blocklist and settings from the JSON file
4. WHEN the Blocklist or settings are modified, THE Desktop_App_Blocker SHALL save changes to the JSON file within 1 second
5. IF the JSON file is corrupted or missing, THEN THE Desktop_App_Blocker SHALL create a new file with default values and log a warning

### Requirement 14: Email Configuration

**User Story:** As a user, I want to configure my email address for OTP delivery, so that I can receive one-time passwords.

#### Acceptance Criteria

1. THE Desktop_App_Blocker SHALL provide an email configuration field in the settings window
2. THE Desktop_App_Blocker SHALL validate that the email address follows standard email format (contains @ and domain)
3. WHEN no email address is configured, THE Desktop_App_Blocker SHALL skip the OTP step and complete the Disable_Challenge after the breathing step
4. WHEN an email address is configured, THE Desktop_App_Blocker SHALL include the OTP step in the Disable_Challenge
5. THE Desktop_App_Blocker SHALL persist the email address to local storage

### Requirement 15: Cooldown Period

**User Story:** As a user, I want to configure how long blocking is disabled after completing the challenge, so that I have enough time to use the app for legitimate purposes.

#### Acceptance Criteria

1. THE Desktop_App_Blocker SHALL provide a cooldown duration setting in the settings window with options: 5 minutes, 15 minutes, 30 minutes, 1 hour, Until manually re-enabled
2. WHEN the Disable_Challenge is completed, THE Desktop_App_Blocker SHALL disable blocking for the configured cooldown duration
3. WHILE the cooldown period is active, THE Desktop_App_Blocker SHALL NOT terminate blocked processes or display the Block_Overlay
4. WHEN the cooldown period expires, THE Desktop_App_Blocker SHALL automatically re-enable blocking
5. THE Desktop_App_Blocker SHALL display the remaining cooldown time in the system tray tooltip
6. THE Desktop_App_Blocker SHALL allow the user to manually re-enable blocking before the cooldown expires via the system tray menu

### Requirement 16: Error Handling and Logging

**User Story:** As a user, I want errors to be handled gracefully, so that the application doesn't crash unexpectedly.

#### Acceptance Criteria

1. WHEN process enumeration fails, THE Desktop_App_Blocker SHALL log the error and continue monitoring
2. WHEN process termination fails, THE Desktop_App_Blocker SHALL log the error and display a user notification
3. WHEN email sending fails, THE Desktop_App_Blocker SHALL display an error message in the OTP step and allow the user to retry or skip
4. WHEN file I/O operations fail, THE Desktop_App_Blocker SHALL log the error and use in-memory defaults
5. THE Desktop_App_Blocker SHALL write all error logs to a log file in the user's application data directory

### Requirement 17: Windows Platform Support

**User Story:** As a user on Windows, I want the Desktop_App_Blocker to work reliably on my operating system, so that I can block desktop applications.

#### Acceptance Criteria

1. THE Desktop_App_Blocker SHALL run on Windows 10 and Windows 11
2. THE Desktop_App_Blocker SHALL use Windows-compatible process enumeration APIs (tasklist or Node.js child_process)
3. THE Desktop_App_Blocker SHALL use Windows-compatible process termination commands (taskkill)
4. THE Desktop_App_Blocker SHALL store data in the Windows user AppData directory (%APPDATA%/desktop-app-blocker)
5. THE Desktop_App_Blocker SHALL integrate with the Windows system tray

### Requirement 18: Cross-Platform Preparation

**User Story:** As a developer, I want the codebase to be structured for future cross-platform support, so that macOS and Linux versions can be added later.

#### Acceptance Criteria

1. THE Desktop_App_Blocker SHALL abstract platform-specific process operations (enumerate, terminate) into a separate module
2. THE Desktop_App_Blocker SHALL use Electron's cross-platform APIs for UI, file system, and system tray operations
3. THE Desktop_App_Blocker SHALL use path.join() and os.homedir() for file paths instead of hardcoded Windows paths
4. THE Desktop_App_Blocker SHALL detect the current platform using process.platform and load the appropriate process operations module
5. THE Desktop_App_Blocker SHALL document platform-specific code with comments indicating Windows-only behavior

### Requirement 19: User Interface Design

**User Story:** As a user, I want the interface to be consistent with the browser extension, so that the experience feels cohesive.

#### Acceptance Criteria

1. THE Block_Overlay SHALL use the same angry cat animation as the browser extension
2. THE Block_Overlay SHALL use the same color scheme and typography as the browser extension
3. THE Disable_Challenge steps SHALL use the same UI components and styling as the browser extension
4. THE settings window SHALL follow the same design language as the browser extension popup
5. THE Desktop_App_Blocker SHALL use the same cat icon as the browser extension for the system tray icon

### Requirement 20: Performance and Resource Usage

**User Story:** As a user, I want the Desktop_App_Blocker to use minimal system resources, so that it doesn't slow down my computer.

#### Acceptance Criteria

1. THE Process_Monitor SHALL use no more than 50MB of RAM during normal operation
2. THE Process_Monitor SHALL use no more than 1% CPU during normal operation (when no blocking is occurring)
3. THE Desktop_App_Blocker SHALL complete process enumeration and blocking detection within 100ms per scan cycle
4. THE Block_Overlay SHALL render at 60 FPS without dropping frames
5. THE Desktop_App_Blocker SHALL release all resources (timers, file handles, windows) when the application exits
