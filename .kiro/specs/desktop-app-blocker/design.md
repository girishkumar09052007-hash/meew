# Design Document: Desktop App Blocker

## 1. Overview

The Desktop App Blocker is an Electron-based desktop application for Windows that monitors running processes and blocks distracting desktop applications (WhatsApp, Telegram, games, etc.) by terminating them and displaying an angry cat overlay. It extends the Social Detox browser extension concept to the desktop environment, using the same 4-step disable challenge system (reason, math, breathing, OTP) to help users maintain focus.

### 1.1 Design Goals

- **Continuous Monitoring**: Detect blocked applications within 1 second of launch
- **Immediate Termination**: Kill blocked processes reliably using Windows APIs
- **Emotional Engagement**: Use the angry cat character to create gentle friction and emotional connection
- **Consistent UX**: Match the browser extension's design language and interaction patterns
- **Minimal Resource Usage**: Use <50MB RAM and <1% CPU during normal operation
- **Cross-Platform Preparation**: Abstract platform-specific code for future macOS/Linux support
- **Reliable Persistence**: Save all settings and blocklist data immediately on change

### 1.2 Integration Points

- **Browser Extension**: Shares design language, cat character, and disable challenge UX
- **Windows OS**: Process enumeration (tasklist), process termination (taskkill), system tray, startup registry
- **Email Service**: Reuses EmailJS configuration for OTP delivery
- **File System**: Stores configuration in %APPDATA%/desktop-app-blocker

### 1.3 Key Technical Decisions

**Process Monitoring Approach**: Use Node.js `child_process.exec()` with Windows `tasklist` command rather than native addons
- Rationale: Simpler implementation, no native compilation required, sufficient performance for 1-second polling
- Trade-off: Slightly higher overhead than native APIs, but well within performance requirements

**Window Management**: Use Electron BrowserWindow with `alwaysOnTop: true` and `setAlwaysOnTop(true, 'screen-saver')` level
- Rationale: Ensures overlay appears above all windows including full-screen apps
- Trade-off: May not work with some games in exclusive full-screen mode (acceptable limitation)

**Data Storage**: Use JSON file in AppData rather than Windows Registry or database
- Rationale: Simple, portable, easy to debug, sufficient for small data volume
- Trade-off: No transactional guarantees, but acceptable for this use case


## 2. Architecture

### 2.1 Component Structure

```
desktop-app-blocker/
├── src/
│   ├── main/
│   │   ├── index.ts                    # Electron main process entry point
│   │   ├── process-monitor.ts          # Process monitoring and blocking logic
│   │   ├── process-operations/
│   │   │   ├── index.ts                # Platform detection and module loading
│   │   │   ├── windows.ts              # Windows-specific process operations
│   │   │   └── types.ts                # Shared types for process operations
│   │   ├── window-manager.ts           # Manages overlay and settings windows
│   │   ├── tray-manager.ts             # System tray icon and menu
│   │   ├── storage-manager.ts          # Data persistence (JSON file)
│   │   └── startup-manager.ts          # Windows startup registration
│   ├── renderer/
│   │   ├── overlay/
│   │   │   ├── index.html              # Block overlay HTML
│   │   │   ├── index.ts                # Block overlay logic
│   │   │   └── styles.css              # Block overlay styles
│   │   ├── settings/
│   │   │   ├── index.html              # Settings window HTML
│   │   │   ├── index.ts                # Settings window logic
│   │   │   └── styles.css              # Settings window styles
│   │   └── shared/
│   │       ├── disable-challenge/      # Reused from browser extension
│   │       │   ├── challenge-modal.ts
│   │       │   ├── steps/
│   │       │   │   ├── breathing-step.ts
│   │       │   │   ├── reason-step.ts
│   │       │   │   ├── math-step.ts
│   │       │   │   └── otp-step.ts
│   │       │   ├── challenge-session.ts
│   │       │   ├── otp-service.ts
│   │       │   └── types.ts
│   │       ├── cat-character.ts        # Cat rendering (reused from extension)
│   │       └── ipc-types.ts            # IPC message type definitions
│   └── types.ts                        # Shared type definitions
├── assets/
│   ├── icons/
│   │   ├── icon.ico                    # System tray icon
│   │   └── cat-angry.gif               # Angry cat animation
│   └── sounds/
│       └── block-sound.mp3             # Optional block notification sound
└── package.json
```

### 2.2 Process Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Main Process (Node.js)                   │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │ Process Monitor  │  │  Window Manager  │                │
│  │  (1s interval)   │  │  - Overlay       │                │
│  │                  │  │  - Settings      │                │
│  └────────┬─────────┘  └────────┬─────────┘                │
│           │                     │                           │
│  ┌────────▼─────────┐  ┌────────▼─────────┐                │
│  │ Process Ops      │  │  Tray Manager    │                │
│  │ (Windows)        │  │  (System Tray)   │                │
│  └──────────────────┘  └──────────────────┘                │
│           │                     │                           │
│  ┌────────▼─────────────────────▼─────────┐                │
│  │        Storage Manager                 │                │
│  │        (JSON Persistence)               │                │
│  └────────────────────────────────────────┘                │
└─────────────────────────────────────────────────────────────┘
                          │
                          │ IPC Communication
                          │
┌─────────────────────────▼─────────────────────────────────┐
│                  Renderer Processes                        │
├────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │  Block Overlay   │  │ Settings Window  │               │
│  │  - Cat Animation │  │  - Blocklist     │               │
│  │  - App Name      │  │  - Master Switch │               │
│  │  - Challenge UI  │  │  - Email Config  │               │
│  └──────────────────┘  └──────────────────┘               │
└────────────────────────────────────────────────────────────┘
```


### 2.3 Data Flow

#### 2.3.1 Process Monitoring and Blocking Flow

```
Timer (1s interval)
         ↓
Process Monitor: Enumerate running processes
         ↓
Extract process names and PIDs
         ↓
Check Master Switch state
         ↓ (if enabled)
Match against enabled blocklist entries
         ↓ (if match found)
Terminate process(es) using PID
         ↓
Window Manager: Show block overlay
         ↓
User clicks "Disable Blocking"
         ↓
Challenge Modal: 4-step challenge
    ├─→ Step 1: Reason (min 10 chars, lie detection)
    ├─→ Step 2: Math (random problem)
    ├─→ Step 3: Breathing (12s animation)
    └─→ Step 4: OTP (if email configured)
         ↓
On success: Disable blocking for cooldown period
On cancel: Close overlay, keep blocking enabled
```

#### 2.3.2 Settings Management Flow

```
User opens settings from tray menu
         ↓
Window Manager: Show settings window
         ↓
User modifies settings (blocklist, email, etc.)
         ↓
IPC: Send changes to main process
         ↓
Storage Manager: Save to JSON file
         ↓
Process Monitor: Reload configuration
         ↓
Settings window: Show success confirmation
```

### 2.4 IPC Communication

**Main → Renderer Messages**:
- `block-detected`: Notify overlay of blocked app (includes app name)
- `settings-loaded`: Send current settings to settings window
- `cooldown-updated`: Send remaining cooldown time to overlay/settings

**Renderer → Main Messages**:
- `disable-challenge-completed`: User completed challenge successfully
- `disable-challenge-cancelled`: User cancelled challenge
- `save-settings`: Save updated settings
- `add-blocklist-entry`: Add new app to blocklist
- `remove-blocklist-entry`: Remove app from blocklist
- `toggle-master-switch`: Enable/disable blocking
- `manually-reenable`: User manually re-enabled blocking before cooldown expired


## 3. Detailed Component Design

### 3.1 Process Monitor (`process-monitor.ts`)

**Responsibility**: Continuously scans running processes, detects blocked applications, and triggers termination.

**Key Methods**:

```typescript
export class ProcessMonitor {
  private intervalId: NodeJS.Timeout | null = null
  private isEnabled: boolean = true
  private cooldownExpiresAt: number | null = null
  
  constructor(
    private processOps: ProcessOperations,
    private storageManager: StorageManager,
    private windowManager: WindowManager
  ) {}
  
  /**
   * Start monitoring with 1-second interval
   */
  start(): void {
    if (this.intervalId) return
    
    this.intervalId = setInterval(() => {
      this.scan().catch(err => {
        console.error('[ProcessMonitor] Scan error:', err)
      })
    }, 1000)
    
    console.log('[ProcessMonitor] Started monitoring')
  }
  
  /**
   * Stop monitoring
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    console.log('[ProcessMonitor] Stopped monitoring')
  }
  
  /**
   * Scan running processes and block if necessary
   */
  private async scan(): Promise<void> {
    // Check if blocking is active
    if (!this.isEnabled || this.isInCooldown()) {
      return
    }
    
    // Get current settings
    const settings = await this.storageManager.getSettings()
    if (!settings.masterSwitchEnabled) {
      return
    }
    
    // Enumerate running processes
    const processes = await this.processOps.enumerate()
    
    // Check each process against blocklist
    const blocklist = settings.blocklist.filter(entry => entry.enabled)
    
    for (const entry of blocklist) {
      const matchingProcesses = this.findMatches(processes, entry.executableName)
      
      if (matchingProcesses.length > 0) {
        await this.blockProcesses(matchingProcesses, entry)
      }
    }
  }
  
  /**
   * Find processes matching the executable name (supports wildcards)
   */
  private findMatches(
    processes: ProcessInfo[],
    pattern: string
  ): ProcessInfo[] {
    const regex = this.patternToRegex(pattern)
    return processes.filter(p => regex.test(p.name))
  }
  
  /**
   * Convert wildcard pattern to regex (case-insensitive)
   */
  private patternToRegex(pattern: string): RegExp {
    const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&')
    const withWildcards = escaped.replace(/\*/g, '.*')
    return new RegExp(`^${withWildcards}$`, 'i')
  }
  
  /**
   * Terminate processes and show overlay
   */
  private async blockProcesses(
    processes: ProcessInfo[],
    entry: BlocklistEntry
  ): Promise<void> {
    console.log(`[ProcessMonitor] Blocking ${processes.length} instance(s) of ${entry.label}`)
    
    // Terminate all matching processes
    for (const process of processes) {
      try {
        await this.processOps.terminate(process.pid)
        console.log(`[ProcessMonitor] Terminated PID ${process.pid}`)
      } catch (error) {
        console.error(`[ProcessMonitor] Failed to terminate PID ${process.pid}:`, error)
        
        // Retry once after 500ms
        await new Promise(resolve => setTimeout(resolve, 500))
        try {
          await this.processOps.terminate(process.pid)
          console.log(`[ProcessMonitor] Terminated PID ${process.pid} (retry)`)
        } catch (retryError) {
          console.error(`[ProcessMonitor] Retry failed for PID ${process.pid}:`, retryError)
          // Show error notification to user
          this.windowManager.showErrorNotification(
            `Failed to block ${entry.label}. Please close it manually.`
          )
        }
      }
    }
    
    // Show block overlay
    this.windowManager.showBlockOverlay(entry.label)
  }
  
  /**
   * Check if currently in cooldown period
   */
  private isInCooldown(): boolean {
    if (!this.cooldownExpiresAt) return false
    return Date.now() < this.cooldownExpiresAt
  }
  
  /**
   * Start cooldown period after successful challenge
   */
  startCooldown(durationMs: number): void {
    this.cooldownExpiresAt = Date.now() + durationMs
    console.log(`[ProcessMonitor] Cooldown started for ${durationMs}ms`)
  }
  
  /**
   * Manually end cooldown period
   */
  endCooldown(): void {
    this.cooldownExpiresAt = null
    console.log('[ProcessMonitor] Cooldown ended manually')
  }
  
  /**
   * Update master switch state
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled
    console.log(`[ProcessMonitor] Blocking ${enabled ? 'enabled' : 'disabled'}`)
  }
}
```


### 3.2 Process Operations - Windows Implementation (`process-operations/windows.ts`)

**Responsibility**: Platform-specific process enumeration and termination for Windows.

**Implementation**:

```typescript
import { exec } from 'child_process'
import { promisify } from 'util'
import type { ProcessOperations, ProcessInfo } from './types'

const execAsync = promisify(exec)

export class WindowsProcessOperations implements ProcessOperations {
  /**
   * Enumerate running processes using Windows tasklist command
   */
  async enumerate(): Promise<ProcessInfo[]> {
    try {
      // Use CSV format for easier parsing
      const { stdout } = await execAsync('tasklist /FO CSV /NH')
      
      return this.parseTasklistOutput(stdout)
    } catch (error) {
      console.error('[WindowsProcessOps] Enumeration failed:', error)
      throw new Error('Failed to enumerate processes')
    }
  }
  
  /**
   * Terminate process by PID using Windows taskkill command
   */
  async terminate(pid: number): Promise<void> {
    try {
      // /F = force termination, /T = terminate child processes
      await execAsync(`taskkill /F /PID ${pid} /T`)
    } catch (error) {
      console.error(`[WindowsProcessOps] Failed to terminate PID ${pid}:`, error)
      throw new Error(`Failed to terminate process ${pid}`)
    }
  }
  
  /**
   * Parse tasklist CSV output into ProcessInfo array
   */
  private parseTasklistOutput(output: string): ProcessInfo[] {
    const lines = output.trim().split('\n')
    const processes: ProcessInfo[] = []
    
    for (const line of lines) {
      // CSV format: "name","pid","session","session#","mem"
      const match = line.match(/"([^"]+)","(\d+)"/)
      if (match) {
        const [, name, pidStr] = match
        processes.push({
          name: name.trim(),
          pid: parseInt(pidStr, 10)
        })
      }
    }
    
    return processes
  }
}
```

**Type Definitions** (`process-operations/types.ts`):

```typescript
export interface ProcessInfo {
  name: string  // Executable name (e.g., "WhatsApp.exe")
  pid: number   // Process ID
}

export interface ProcessOperations {
  /**
   * Get list of currently running processes
   */
  enumerate(): Promise<ProcessInfo[]>
  
  /**
   * Terminate a process by PID
   */
  terminate(pid: number): Promise<void>
}
```

**Platform Detection** (`process-operations/index.ts`):

```typescript
import type { ProcessOperations } from './types'
import { WindowsProcessOperations } from './windows'

/**
 * Get platform-specific process operations implementation
 */
export function getProcessOperations(): ProcessOperations {
  const platform = process.platform
  
  switch (platform) {
    case 'win32':
      return new WindowsProcessOperations()
    
    case 'darwin':
      // TODO: Implement macOS support
      throw new Error('macOS support not yet implemented')
    
    case 'linux':
      // TODO: Implement Linux support
      throw new Error('Linux support not yet implemented')
    
    default:
      throw new Error(`Unsupported platform: ${platform}`)
  }
}

export type { ProcessOperations, ProcessInfo } from './types'
```


### 3.3 Window Manager (`window-manager.ts`)

**Responsibility**: Creates and manages Electron windows (overlay, settings).

**Implementation**:

```typescript
import { BrowserWindow, screen, Notification } from 'electron'
import path from 'path'

export class WindowManager {
  private overlayWindow: BrowserWindow | null = null
  private settingsWindow: BrowserWindow | null = null
  
  /**
   * Show full-screen block overlay with angry cat
   */
  showBlockOverlay(blockedAppName: string): void {
    if (this.overlayWindow) {
      // Already showing, just update the app name
      this.overlayWindow.webContents.send('update-blocked-app', blockedAppName)
      this.overlayWindow.focus()
      return
    }
    
    const { width, height } = screen.getPrimaryDisplay().workAreaSize
    
    this.overlayWindow = new BrowserWindow({
      width,
      height,
      fullscreen: true,
      alwaysOnTop: true,
      frame: false,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      closable: false,
      skipTaskbar: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, '../preload/overlay.js')
      }
    })
    
    // Set to highest always-on-top level (above full-screen apps)
    this.overlayWindow.setAlwaysOnTop(true, 'screen-saver')
    
    // Prevent closing via Alt+F4
    this.overlayWindow.setClosable(false)
    
    // Load overlay HTML
    this.overlayWindow.loadFile(path.join(__dirname, '../renderer/overlay/index.html'))
    
    // Send blocked app name after load
    this.overlayWindow.webContents.once('did-finish-load', () => {
      this.overlayWindow!.webContents.send('blocked-app-name', blockedAppName)
    })
    
    // Handle window close (should only happen programmatically)
    this.overlayWindow.on('closed', () => {
      this.overlayWindow = null
    })
  }
  
  /**
   * Close block overlay
   */
  closeBlockOverlay(): void {
    if (this.overlayWindow) {
      this.overlayWindow.destroy()
      this.overlayWindow = null
    }
  }
  
  /**
   * Show settings window
   */
  showSettings(): void {
    if (this.settingsWindow) {
      this.settingsWindow.focus()
      return
    }
    
    this.settingsWindow = new BrowserWindow({
      width: 800,
      height: 600,
      resizable: true,
      minimizable: true,
      maximizable: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, '../preload/settings.js')
      }
    })
    
    this.settingsWindow.loadFile(path.join(__dirname, '../renderer/settings/index.html'))
    
    // Minimize to tray instead of closing
    this.settingsWindow.on('close', (event) => {
      if (!this.settingsWindow!.isDestroyed()) {
        event.preventDefault()
        this.settingsWindow!.hide()
      }
    })
    
    this.settingsWindow.on('closed', () => {
      this.settingsWindow = null
    })
  }
  
  /**
   * Hide settings window (minimize to tray)
   */
  hideSettings(): void {
    if (this.settingsWindow) {
      this.settingsWindow.hide()
    }
  }
  
  /**
   * Show error notification
   */
  showErrorNotification(message: string): void {
    const notification = new Notification({
      title: 'Desktop App Blocker',
      body: message,
      urgency: 'critical'
    })
    notification.show()
  }
  
  /**
   * Clean up all windows
   */
  destroy(): void {
    this.closeBlockOverlay()
    if (this.settingsWindow) {
      this.settingsWindow.destroy()
      this.settingsWindow = null
    }
  }
}
```


### 3.4 Storage Manager (`storage-manager.ts`)

**Responsibility**: Persists and loads settings and blocklist from JSON file.

**Implementation**:

```typescript
import fs from 'fs/promises'
import path from 'path'
import { app } from 'electron'

export interface BlocklistEntry {
  id: string              // Unique identifier (UUID)
  label: string           // Display name (e.g., "WhatsApp")
  executableName: string  // Executable pattern (e.g., "WhatsApp.exe", "game*.exe")
  enabled: boolean        // Whether this entry is active
}

export interface Settings {
  masterSwitchEnabled: boolean
  blocklist: BlocklistEntry[]
  email?: string
  cooldownDuration: number  // milliseconds
  startOnBoot: boolean
  emailServiceConfig?: {
    serviceId: string
    templateId: string
    publicKey: string
  }
}

const DEFAULT_SETTINGS: Settings = {
  masterSwitchEnabled: true,
  blocklist: [],
  cooldownDuration: 15 * 60 * 1000,  // 15 minutes
  startOnBoot: false
}

export class StorageManager {
  private settingsPath: string
  private settings: Settings | null = null
  
  constructor() {
    const userDataPath = app.getPath('userData')
    this.settingsPath = path.join(userDataPath, 'settings.json')
  }
  
  /**
   * Load settings from disk (or create with defaults)
   */
  async load(): Promise<Settings> {
    try {
      const data = await fs.readFile(this.settingsPath, 'utf-8')
      this.settings = JSON.parse(data)
      console.log('[StorageManager] Settings loaded')
      return this.settings!
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // File doesn't exist, create with defaults
        console.log('[StorageManager] No settings file found, creating defaults')
        this.settings = { ...DEFAULT_SETTINGS }
        await this.save()
        return this.settings
      }
      
      // Corrupted file
      console.error('[StorageManager] Failed to load settings:', error)
      console.warn('[StorageManager] Using defaults due to corrupted file')
      this.settings = { ...DEFAULT_SETTINGS }
      await this.save()
      return this.settings
    }
  }
  
  /**
   * Get current settings (loads if not cached)
   */
  async getSettings(): Promise<Settings> {
    if (!this.settings) {
      await this.load()
    }
    return this.settings!
  }
  
  /**
   * Save settings to disk
   */
  async save(): Promise<void> {
    if (!this.settings) {
      throw new Error('No settings to save')
    }
    
    try {
      const data = JSON.stringify(this.settings, null, 2)
      await fs.writeFile(this.settingsPath, data, 'utf-8')
      console.log('[StorageManager] Settings saved')
    } catch (error) {
      console.error('[StorageManager] Failed to save settings:', error)
      throw error
    }
  }
  
  /**
   * Update settings and save immediately
   */
  async updateSettings(updates: Partial<Settings>): Promise<void> {
    if (!this.settings) {
      await this.load()
    }
    
    this.settings = { ...this.settings!, ...updates }
    await this.save()
  }
  
  /**
   * Add blocklist entry
   */
  async addBlocklistEntry(entry: Omit<BlocklistEntry, 'id'>): Promise<BlocklistEntry> {
    if (!this.settings) {
      await this.load()
    }
    
    // Check for duplicate executable name
    const duplicate = this.settings!.blocklist.find(
      e => e.executableName.toLowerCase() === entry.executableName.toLowerCase()
    )
    if (duplicate) {
      throw new Error(`Application "${entry.executableName}" is already in the blocklist`)
    }
    
    const newEntry: BlocklistEntry = {
      ...entry,
      id: this.generateId()
    }
    
    this.settings!.blocklist.push(newEntry)
    await this.save()
    
    return newEntry
  }
  
  /**
   * Remove blocklist entry by ID
   */
  async removeBlocklistEntry(id: string): Promise<void> {
    if (!this.settings) {
      await this.load()
    }
    
    this.settings!.blocklist = this.settings!.blocklist.filter(e => e.id !== id)
    await this.save()
  }
  
  /**
   * Toggle blocklist entry enabled state
   */
  async toggleBlocklistEntry(id: string): Promise<void> {
    if (!this.settings) {
      await this.load()
    }
    
    const entry = this.settings!.blocklist.find(e => e.id === id)
    if (entry) {
      entry.enabled = !entry.enabled
      await this.save()
    }
  }
  
  /**
   * Generate unique ID for blocklist entries
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}
```


### 3.5 Tray Manager (`tray-manager.ts`)

**Responsibility**: Creates system tray icon and context menu.

**Implementation**:

```typescript
import { Tray, Menu, nativeImage, app } from 'electron'
import path from 'path'

export class TrayManager {
  private tray: Tray | null = null
  
  constructor(
    private onOpenSettings: () => void,
    private onToggleMasterSwitch: () => void,
    private onQuit: () => void,
    private getMasterSwitchState: () => boolean
  ) {}
  
  /**
   * Create system tray icon and menu
   */
  create(): void {
    const iconPath = path.join(__dirname, '../../assets/icons/icon.ico')
    const icon = nativeImage.createFromPath(iconPath)
    
    this.tray = new Tray(icon.resize({ width: 16, height: 16 }))
    this.tray.setToolTip('Desktop App Blocker')
    
    this.updateMenu()
    
    // Double-click to open settings
    this.tray.on('double-click', () => {
      this.onOpenSettings()
    })
  }
  
  /**
   * Update context menu (call when master switch state changes)
   */
  updateMenu(): void {
    if (!this.tray) return
    
    const isEnabled = this.getMasterSwitchState()
    
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open Settings',
        click: () => this.onOpenSettings()
      },
      { type: 'separator' },
      {
        label: isEnabled ? 'Disable Blocking' : 'Enable Blocking',
        click: () => this.onToggleMasterSwitch()
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => this.onQuit()
      }
    ])
    
    this.tray.setContextMenu(contextMenu)
  }
  
  /**
   * Update tooltip (e.g., to show cooldown time)
   */
  setTooltip(text: string): void {
    if (this.tray) {
      this.tray.setToolTip(text)
    }
  }
  
  /**
   * Clean up tray icon
   */
  destroy(): void {
    if (this.tray) {
      this.tray.destroy()
      this.tray = null
    }
  }
}
```

### 3.6 Startup Manager (`startup-manager.ts`)

**Responsibility**: Manages Windows startup registration.

**Implementation**:

```typescript
import { app } from 'electron'

export class StartupManager {
  /**
   * Enable auto-start on Windows login
   */
  enable(): void {
    if (process.platform !== 'win32') {
      console.warn('[StartupManager] Auto-start only supported on Windows')
      return
    }
    
    app.setLoginItemSettings({
      openAtLogin: true,
      openAsHidden: true,  // Start minimized to tray
      path: process.execPath,
      args: ['--hidden']
    })
    
    console.log('[StartupManager] Auto-start enabled')
  }
  
  /**
   * Disable auto-start
   */
  disable(): void {
    if (process.platform !== 'win32') {
      return
    }
    
    app.setLoginItemSettings({
      openAtLogin: false
    })
    
    console.log('[StartupManager] Auto-start disabled')
  }
  
  /**
   * Check if auto-start is enabled
   */
  isEnabled(): boolean {
    if (process.platform !== 'win32') {
      return false
    }
    
    const settings = app.getLoginItemSettings()
    return settings.openAtLogin
  }
}
```


### 3.7 Main Process Entry Point (`main/index.ts`)

**Responsibility**: Initializes all components and coordinates the application lifecycle.

**Implementation**:

```typescript
import { app, ipcMain } from 'electron'
import { ProcessMonitor } from './process-monitor'
import { getProcessOperations } from './process-operations'
import { WindowManager } from './window-manager'
import { StorageManager } from './storage-manager'
import { TrayManager } from './tray-manager'
import { StartupManager } from './startup-manager'

class DesktopAppBlocker {
  private processMonitor!: ProcessMonitor
  private windowManager!: WindowManager
  private storageManager!: StorageManager
  private trayManager!: TrayManager
  private startupManager!: StartupManager
  
  async initialize(): Promise<void> {
    // Initialize managers
    this.storageManager = new StorageManager()
    this.windowManager = new WindowManager()
    this.startupManager = new StartupManager()
    
    // Load settings
    const settings = await this.storageManager.load()
    
    // Initialize process monitor
    const processOps = getProcessOperations()
    this.processMonitor = new ProcessMonitor(
      processOps,
      this.storageManager,
      this.windowManager
    )
    
    // Initialize tray
    this.trayManager = new TrayManager(
      () => this.windowManager.showSettings(),
      () => this.toggleMasterSwitch(),
      () => this.quit(),
      () => this.storageManager.getSettings().then(s => s.masterSwitchEnabled)
    )
    this.trayManager.create()
    
    // Apply startup setting
    if (settings.startOnBoot) {
      this.startupManager.enable()
    }
    
    // Start monitoring if enabled
    if (settings.masterSwitchEnabled) {
      this.processMonitor.start()
    }
    
    // Setup IPC handlers
    this.setupIpcHandlers()
    
    console.log('[DesktopAppBlocker] Initialized')
  }
  
  private setupIpcHandlers(): void {
    // Settings requests
    ipcMain.handle('get-settings', async () => {
      return await this.storageManager.getSettings()
    })
    
    ipcMain.handle('save-settings', async (_, updates) => {
      await this.storageManager.updateSettings(updates)
      
      // Apply startup setting
      const settings = await this.storageManager.getSettings()
      if (settings.startOnBoot) {
        this.startupManager.enable()
      } else {
        this.startupManager.disable()
      }
      
      return { success: true }
    })
    
    // Blocklist management
    ipcMain.handle('add-blocklist-entry', async (_, entry) => {
      try {
        const newEntry = await this.storageManager.addBlocklistEntry(entry)
        return { success: true, entry: newEntry }
      } catch (error) {
        return { success: false, error: (error as Error).message }
      }
    })
    
    ipcMain.handle('remove-blocklist-entry', async (_, id) => {
      await this.storageManager.removeBlocklistEntry(id)
      return { success: true }
    })
    
    ipcMain.handle('toggle-blocklist-entry', async (_, id) => {
      await this.storageManager.toggleBlocklistEntry(id)
      return { success: true }
    })
    
    // Master switch
    ipcMain.handle('toggle-master-switch', async () => {
      const settings = await this.storageManager.getSettings()
      const newState = !settings.masterSwitchEnabled
      
      await this.storageManager.updateSettings({ masterSwitchEnabled: newState })
      
      if (newState) {
        this.processMonitor.start()
      } else {
        this.processMonitor.stop()
      }
      
      this.trayManager.updateMenu()
      
      return { success: true, enabled: newState }
    })
    
    // Disable challenge
    ipcMain.handle('disable-challenge-completed', async () => {
      const settings = await this.storageManager.getSettings()
      
      // Start cooldown
      this.processMonitor.startCooldown(settings.cooldownDuration)
      
      // Close overlay
      this.windowManager.closeBlockOverlay()
      
      // Update tray tooltip
      this.updateCooldownTooltip(settings.cooldownDuration)
      
      return { success: true }
    })
    
    ipcMain.handle('disable-challenge-cancelled', async () => {
      // Just close overlay, keep blocking enabled
      this.windowManager.closeBlockOverlay()
      return { success: true }
    })
    
    ipcMain.handle('manually-reenable', async () => {
      this.processMonitor.endCooldown()
      this.trayManager.setTooltip('Desktop App Blocker')
      return { success: true }
    })
  }
  
  private async toggleMasterSwitch(): Promise<void> {
    const settings = await this.storageManager.getSettings()
    const newState = !settings.masterSwitchEnabled
    
    await this.storageManager.updateSettings({ masterSwitchEnabled: newState })
    
    if (newState) {
      this.processMonitor.start()
    } else {
      this.processMonitor.stop()
    }
    
    this.trayManager.updateMenu()
  }
  
  private updateCooldownTooltip(durationMs: number): void {
    const minutes = Math.ceil(durationMs / 60000)
    this.trayManager.setTooltip(`Desktop App Blocker (Cooldown: ${minutes}m)`)
    
    // Update every minute
    const interval = setInterval(() => {
      const remaining = this.processMonitor['cooldownExpiresAt']
      if (!remaining || Date.now() >= remaining) {
        clearInterval(interval)
        this.trayManager.setTooltip('Desktop App Blocker')
        return
      }
      
      const remainingMinutes = Math.ceil((remaining - Date.now()) / 60000)
      this.trayManager.setTooltip(`Desktop App Blocker (Cooldown: ${remainingMinutes}m)`)
    }, 60000)
  }
  
  private quit(): void {
    this.processMonitor.stop()
    this.windowManager.destroy()
    this.trayManager.destroy()
    app.quit()
  }
}

// Electron app lifecycle
app.whenReady().then(async () => {
  const blocker = new DesktopAppBlocker()
  await blocker.initialize()
})

app.on('window-all-closed', () => {
  // Don't quit on window close (run in tray)
})

app.on('activate', () => {
  // macOS specific - not applicable for Windows-only app
})
```


## 4. Data Models

### 4.1 Settings Schema

```typescript
interface Settings {
  // Master on/off switch
  masterSwitchEnabled: boolean
  
  // List of blocked applications
  blocklist: BlocklistEntry[]
  
  // Email for OTP delivery (optional)
  email?: string
  
  // Cooldown duration after successful challenge (milliseconds)
  cooldownDuration: number
  
  // Auto-start on Windows login
  startOnBoot: boolean
  
  // EmailJS configuration for OTP delivery
  emailServiceConfig?: {
    serviceId: string
    templateId: string
    publicKey: string
  }
}
```

### 4.2 Blocklist Entry Schema

```typescript
interface BlocklistEntry {
  // Unique identifier
  id: string
  
  // Display name shown in UI and overlay
  label: string
  
  // Executable name or pattern (supports wildcards)
  // Examples: "WhatsApp.exe", "Telegram.exe", "game*.exe"
  executableName: string
  
  // Whether this entry is currently active
  enabled: boolean
}
```

### 4.3 Process Info Schema

```typescript
interface ProcessInfo {
  // Executable name (e.g., "WhatsApp.exe")
  name: string
  
  // Process ID
  pid: number
}
```

### 4.4 Cooldown Duration Options

```typescript
enum CooldownDuration {
  FIVE_MINUTES = 5 * 60 * 1000,
  FIFTEEN_MINUTES = 15 * 60 * 1000,
  THIRTY_MINUTES = 30 * 60 * 1000,
  ONE_HOUR = 60 * 60 * 1000,
  UNTIL_MANUAL = -1  // Special value: no automatic re-enable
}
```

### 4.5 Storage File Location

**Windows**: `%APPDATA%\desktop-app-blocker\settings.json`

**Example Path**: `C:\Users\Username\AppData\Roaming\desktop-app-blocker\settings.json`

**Example File Content**:

```json
{
  "masterSwitchEnabled": true,
  "blocklist": [
    {
      "id": "1704067200000-abc123def",
      "label": "WhatsApp",
      "executableName": "WhatsApp.exe",
      "enabled": true
    },
    {
      "id": "1704067201000-xyz789ghi",
      "label": "Telegram",
      "executableName": "Telegram.exe",
      "enabled": true
    },
    {
      "id": "1704067202000-mno456pqr",
      "label": "All Games",
      "executableName": "game*.exe",
      "enabled": false
    }
  ],
  "email": "user@gmail.com",
  "cooldownDuration": 900000,
  "startOnBoot": true,
  "emailServiceConfig": {
    "serviceId": "service_abc123",
    "templateId": "template_xyz789",
    "publicKey": "user_mno456"
  }
}
```


## 5. User Interface Design

### 5.1 Block Overlay Window

**Layout**:

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                    [Angry Cat Animation]                │
│                                                         │
│              Application Blocked: WhatsApp              │
│                                                         │
│         This app is blocked to help you stay focused    │
│                                                         │
│                                                         │
│         [Disable Blocking]    [Go Back]                 │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Styling**:
- Full-screen overlay with semi-transparent dark background
- Angry cat animation centered at top (reused from browser extension)
- Large, bold text for blocked app name
- Motivational message in smaller text
- Two prominent buttons at bottom
- Color scheme matches browser extension (purple/violet theme)

**Behavior**:
- Always on top of all windows (including full-screen apps)
- Cannot be closed via Alt+F4 or taskbar
- "Go Back" button closes overlay without disabling blocking
- "Disable Blocking" button opens 4-step challenge modal

### 5.2 Settings Window

**Layout**:

```
┌─────────────────────────────────────────────────────────┐
│  Desktop App Blocker Settings                     [X]   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Master Switch                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Blocking Enabled  [Toggle Switch: ON]          │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Blocked Applications                                   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  WhatsApp (WhatsApp.exe)        [✓] [Remove]   │   │
│  │  Telegram (Telegram.exe)        [✓] [Remove]   │   │
│  │  Games (game*.exe)              [ ] [Remove]   │   │
│  │                                                 │   │
│  │  [+ Add Application]                            │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Email Configuration                                    │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Email: [user@gmail.com          ]  [Save]     │   │
│  │  Status: ✅ Email registered                    │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Cooldown Duration                                      │
│  ┌─────────────────────────────────────────────────┐   │
│  │  After completing challenge, disable for:       │   │
│  │  ( ) 5 minutes                                  │   │
│  │  (•) 15 minutes                                 │   │
│  │  ( ) 30 minutes                                 │   │
│  │  ( ) 1 hour                                     │   │
│  │  ( ) Until manually re-enabled                  │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Startup                                                │
│  ┌─────────────────────────────────────────────────┐   │
│  │  [✓] Start on Windows startup                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Add Application Dialog**:

```
┌─────────────────────────────────────────────────────────┐
│  Add Blocked Application                          [X]   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Display Name:                                          │
│  [WhatsApp                                        ]     │
│                                                         │
│  Executable Name:                                       │
│  [WhatsApp.exe                                    ]     │
│                                                         │
│  💡 Tip: Use wildcards for patterns (e.g., game*.exe)  │
│                                                         │
│                          [Cancel]  [Add]                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 5.3 Disable Challenge Modal

The 4-step challenge modal is reused from the browser extension with minimal modifications:

**Step 1: Reason**
- Text input with minimum 10 characters
- Lie detection for common evasive answers
- Cat message: "I'll miss you... but I understand if you need to go. Can you tell me why? 😿"

**Step 2: Math**
- Random arithmetic problem (addition, subtraction, or multiplication)
- Operands between 10 and 50
- Cat message: "Are you sure about this? Prove you're thinking clearly! 🤔"

**Step 3: Breathing**
- 12-second guided breathing animation
- Visual expanding/contracting circle
- Text instructions: "Breathe in" → "Hold" → "Breathe out"
- Cat message: "Let's take a deep breath together. You've got this! 🐱"

**Step 4: OTP** (if email configured)
- 6-digit code sent to registered email
- 5-minute expiration
- Resend option
- Cat message: "This is your last chance to reconsider. I believe in you! 💪"

**Note**: If no email is configured, skip Step 4 and complete challenge after Step 3.


## 6. Error Handling

### 6.1 Process Enumeration Errors

**Scenario**: `tasklist` command fails or returns invalid output

**Handling**:
1. Log error to console with full details
2. Continue monitoring (don't crash)
3. Retry on next scan cycle (1 second later)
4. If errors persist for >10 consecutive cycles, show notification to user

**Example**:
```typescript
try {
  const processes = await this.processOps.enumerate()
} catch (error) {
  console.error('[ProcessMonitor] Enumeration failed:', error)
  this.consecutiveErrors++
  
  if (this.consecutiveErrors >= 10) {
    this.windowManager.showErrorNotification(
      'Process monitoring is experiencing issues. Please restart the application.'
    )
    this.consecutiveErrors = 0  // Reset to avoid spam
  }
  return  // Skip this scan cycle
}

// Reset error counter on success
this.consecutiveErrors = 0
```

### 6.2 Process Termination Errors

**Scenario**: `taskkill` command fails (process already closed, insufficient permissions, etc.)

**Handling**:
1. Log error with PID and app name
2. Retry once after 500ms delay
3. If retry fails, show notification to user
4. Still show block overlay (user may have closed app manually)

**Example**:
```typescript
try {
  await this.processOps.terminate(process.pid)
} catch (error) {
  console.error(`[ProcessMonitor] Failed to terminate PID ${process.pid}:`, error)
  
  // Retry once
  await new Promise(resolve => setTimeout(resolve, 500))
  try {
    await this.processOps.terminate(process.pid)
  } catch (retryError) {
    // Show user notification
    this.windowManager.showErrorNotification(
      `Failed to block ${entry.label}. Please close it manually.`
    )
  }
}
```

### 6.3 File I/O Errors

**Scenario**: Cannot read or write settings.json (permissions, disk full, corrupted file)

**Handling**:

**On Load**:
1. If file doesn't exist: Create with defaults
2. If file is corrupted: Log warning, use defaults, overwrite with defaults
3. If read fails due to permissions: Log error, use defaults, show notification

**On Save**:
1. If write fails: Log error, keep in-memory state, show notification
2. Retry save on next change
3. Don't crash or lose in-memory state

**Example**:
```typescript
async load(): Promise<Settings> {
  try {
    const data = await fs.readFile(this.settingsPath, 'utf-8')
    this.settings = JSON.parse(data)
    return this.settings
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      // File doesn't exist - create defaults
      this.settings = { ...DEFAULT_SETTINGS }
      await this.save()
      return this.settings
    }
    
    // Corrupted or permission error
    console.error('[StorageManager] Load failed:', error)
    this.windowManager.showErrorNotification(
      'Failed to load settings. Using defaults.'
    )
    this.settings = { ...DEFAULT_SETTINGS }
    return this.settings
  }
}
```

### 6.4 Email Sending Errors

**Scenario**: OTP email fails to send (network error, invalid EmailJS config, rate limit)

**Handling**:
1. Show error message in OTP step UI
2. Provide "Retry" button
3. Provide "Skip OTP" button (completes challenge without OTP)
4. Log error details for debugging

**Example**:
```typescript
try {
  await OTPService.sendOTP(email)
  this.otpStep.showSuccess('Code sent! Check your email.')
} catch (error) {
  console.error('[OTPService] Send failed:', error)
  this.otpStep.showError(
    'Failed to send code. Check your internet connection and try again.'
  )
  this.otpStep.showSkipButton()  // Allow user to skip OTP step
}
```

### 6.5 Window Creation Errors

**Scenario**: Cannot create overlay or settings window (rare, but possible)

**Handling**:
1. Log error with full details
2. Show system notification as fallback
3. Don't crash main process
4. Allow retry on next trigger

**Example**:
```typescript
try {
  this.overlayWindow = new BrowserWindow({ /* config */ })
  this.overlayWindow.loadFile(overlayPath)
} catch (error) {
  console.error('[WindowManager] Failed to create overlay:', error)
  
  // Fallback: show system notification
  const notification = new Notification({
    title: 'Desktop App Blocker',
    body: `${blockedAppName} was blocked. Please close it manually.`,
    urgency: 'critical'
  })
  notification.show()
}
```

### 6.6 Startup Registration Errors

**Scenario**: Cannot register in Windows startup (permissions, registry access)

**Handling**:
1. Log error
2. Show notification to user
3. Keep "Start on Windows startup" checkbox unchecked in settings
4. Don't prevent app from running

**Example**:
```typescript
try {
  app.setLoginItemSettings({ openAtLogin: true })
} catch (error) {
  console.error('[StartupManager] Failed to enable auto-start:', error)
  this.windowManager.showErrorNotification(
    'Failed to enable auto-start. You may need to run as administrator.'
  )
  
  // Update settings to reflect actual state
  await this.storageManager.updateSettings({ startOnBoot: false })
}
```


## 7. Testing Strategy

### 7.1 Unit Testing

**Test Framework**: Vitest (consistent with browser extension)

**Components to Test**:

1. **Process Operations (Windows)**
   - Test `parseTasklistOutput()` with various CSV formats
   - Test pattern matching (exact, wildcard, case-insensitive)
   - Mock `child_process.exec` for process enumeration and termination
   - Test error handling for invalid output

2. **Storage Manager**
   - Test loading with missing file (creates defaults)
   - Test loading with corrupted file (uses defaults)
   - Test saving and loading round-trip
   - Test blocklist operations (add, remove, toggle)
   - Test duplicate detection
   - Mock `fs/promises` for file operations

3. **Process Monitor**
   - Test pattern matching logic (`patternToRegex`, `findMatches`)
   - Test cooldown state management
   - Test master switch state handling
   - Mock dependencies (ProcessOperations, StorageManager, WindowManager)

4. **Startup Manager**
   - Test enable/disable/isEnabled methods
   - Mock `app.setLoginItemSettings` and `app.getLoginItemSettings`

**Example Test**:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { WindowsProcessOperations } from '../src/main/process-operations/windows'

describe('WindowsProcessOperations', () => {
  describe('parseTasklistOutput', () => {
    it('should parse valid CSV output', () => {
      const ops = new WindowsProcessOperations()
      const output = `
"WhatsApp.exe","1234","Console","1","50,000 K"
"Telegram.exe","5678","Console","1","75,000 K"
      `.trim()
      
      const processes = ops['parseTasklistOutput'](output)
      
      expect(processes).toHaveLength(2)
      expect(processes[0]).toEqual({ name: 'WhatsApp.exe', pid: 1234 })
      expect(processes[1]).toEqual({ name: 'Telegram.exe', pid: 5678 })
    })
    
    it('should handle empty output', () => {
      const ops = new WindowsProcessOperations()
      const processes = ops['parseTasklistOutput']('')
      expect(processes).toHaveLength(0)
    })
  })
})
```

### 7.2 Integration Testing

**Test Framework**: Playwright (for renderer process testing)

**Scenarios to Test**:

1. **Settings Window**
   - Add blocklist entry via UI
   - Remove blocklist entry via UI
   - Toggle blocklist entry enabled state
   - Toggle master switch
   - Save email configuration
   - Change cooldown duration
   - Toggle startup setting

2. **Block Overlay**
   - Display overlay when app is blocked
   - Click "Go Back" button (closes overlay)
   - Click "Disable Blocking" button (opens challenge)
   - Complete 4-step challenge successfully
   - Cancel challenge at each step

3. **IPC Communication**
   - Main → Renderer: settings-loaded
   - Renderer → Main: save-settings
   - Renderer → Main: add-blocklist-entry
   - Renderer → Main: disable-challenge-completed

**Example Test**:

```typescript
import { test, expect } from '@playwright/test'
import { _electron as electron } from 'playwright'

test('add blocklist entry', async () => {
  const app = await electron.launch({ args: ['main/index.js'] })
  const window = await app.firstWindow()
  
  // Open settings
  await window.click('[data-testid="open-settings"]')
  
  // Click add button
  await window.click('[data-testid="add-app-button"]')
  
  // Fill form
  await window.fill('[data-testid="app-label"]', 'WhatsApp')
  await window.fill('[data-testid="app-executable"]', 'WhatsApp.exe')
  
  // Submit
  await window.click('[data-testid="add-submit"]')
  
  // Verify entry appears in list
  await expect(window.locator('[data-testid="blocklist-entry"]')).toContainText('WhatsApp')
  
  await app.close()
})
```

### 7.3 Manual Testing Checklist

**Process Monitoring**:
- [ ] Launch blocked app → verify it's terminated within 1 second
- [ ] Launch multiple instances → verify all are terminated
- [ ] Launch app with wildcard pattern → verify it's blocked
- [ ] Disable master switch → verify apps are not blocked
- [ ] Enable master switch → verify blocking resumes

**Block Overlay**:
- [ ] Verify overlay appears full-screen and always-on-top
- [ ] Verify overlay shows correct app name
- [ ] Verify "Go Back" button closes overlay
- [ ] Verify "Disable Blocking" button opens challenge

**Disable Challenge**:
- [ ] Complete all 4 steps successfully → verify blocking is disabled for cooldown period
- [ ] Cancel at each step → verify overlay closes and blocking remains enabled
- [ ] Enter invalid reason (lie) → verify warning is shown
- [ ] Enter incorrect math answer → verify new problem is generated
- [ ] Wait for breathing animation → verify it auto-advances
- [ ] Enter incorrect OTP → verify error is shown
- [ ] Skip OTP (no email configured) → verify challenge completes after breathing

**Settings**:
- [ ] Add blocklist entry → verify it appears in list and is saved
- [ ] Remove blocklist entry → verify it's removed and saved
- [ ] Toggle entry enabled state → verify blocking behavior changes
- [ ] Toggle master switch → verify monitoring starts/stops
- [ ] Save email → verify OTP step appears in challenge
- [ ] Change cooldown duration → verify new duration is applied
- [ ] Enable startup → verify app appears in Task Manager startup list
- [ ] Disable startup → verify app is removed from startup list

**System Tray**:
- [ ] Verify tray icon appears on startup
- [ ] Right-click → verify context menu appears
- [ ] Click "Open Settings" → verify settings window opens
- [ ] Click "Enable/Disable Blocking" → verify master switch toggles
- [ ] Click "Quit" → verify app exits completely

**Cooldown**:
- [ ] Complete challenge → verify cooldown starts
- [ ] Verify tray tooltip shows remaining time
- [ ] Wait for cooldown to expire → verify blocking resumes automatically
- [ ] Manually re-enable during cooldown → verify blocking resumes immediately

**Error Handling**:
- [ ] Corrupt settings.json → verify app uses defaults and recreates file
- [ ] Delete settings.json → verify app creates new file with defaults
- [ ] Block app without permissions → verify error notification is shown
- [ ] Send OTP without internet → verify error message and retry option

### 7.4 Performance Testing

**Metrics to Measure**:

1. **Memory Usage**
   - Measure RAM usage during idle (target: <50MB)
   - Measure RAM usage during active blocking (target: <60MB)
   - Monitor for memory leaks over 1-hour period

2. **CPU Usage**
   - Measure CPU usage during idle (target: <1%)
   - Measure CPU usage during scan cycle (target: <5% spike)
   - Verify no sustained high CPU usage

3. **Scan Performance**
   - Measure time to enumerate processes (target: <50ms)
   - Measure time to detect and terminate blocked app (target: <200ms total)
   - Verify 1-second scan interval is maintained

**Testing Tools**:
- Windows Task Manager for basic metrics
- Windows Performance Monitor for detailed profiling
- Node.js `process.memoryUsage()` for programmatic monitoring


### 7.5 Property-Based Testing Applicability Assessment

**Is PBT appropriate for this feature?**

This feature is primarily an **Electron desktop application** with the following characteristics:

1. **Infrastructure/System Integration**: Heavy reliance on OS-level operations (process enumeration, process termination, system tray, Windows registry)
2. **UI-Heavy**: Block overlay, settings window, system tray interactions
3. **Side-Effect Operations**: Process termination, file I/O, window management
4. **External Dependencies**: Windows OS APIs, file system, Electron framework

**PBT Assessment by Component**:

- **Process Monitoring**: Tests OS integration (tasklist/taskkill) - **NOT suitable for PBT** (use mocked unit tests)
- **Window Management**: Tests Electron BrowserWindow API - **NOT suitable for PBT** (use integration tests)
- **Storage Manager**: Tests file I/O operations - **NOT suitable for PBT** (use mocked unit tests)
- **Pattern Matching**: Pure function logic - **SUITABLE for PBT** (limited scope)
- **UI Rendering**: Tests HTML/CSS rendering - **NOT suitable for PBT** (use snapshot tests)
- **IPC Communication**: Tests Electron IPC - **NOT suitable for PBT** (use integration tests)

**Conclusion**: Property-based testing is **NOT appropriate** as the primary testing strategy for this feature. The application is primarily infrastructure/UI code with side effects. The only pure logic suitable for PBT is the pattern matching function, which is a small part of the overall system.

**Testing Strategy**: Use **unit tests with mocks** for business logic, **integration tests** for Electron components, and **manual testing** for end-to-end workflows. Skip the Correctness Properties section.

**Alternative Testing Approaches**:
- **Mock-based unit tests** for process operations, storage, and monitoring logic
- **Playwright integration tests** for UI interactions and IPC communication
- **Snapshot tests** for settings persistence (JSON structure)
- **Manual testing** for OS integration and system tray behavior


## 8. Security and Privacy

### 8.1 Process Termination Security

**Concern**: Malicious apps could potentially resist termination or exploit the blocking mechanism.

**Mitigations**:
- Use Windows `taskkill /F` (force termination) to bypass graceful shutdown
- Use `/T` flag to terminate child processes
- Retry termination once if first attempt fails
- Log all termination attempts for audit trail
- Show user notification if termination fails (user can manually close)

**Limitations**:
- Cannot terminate processes running with higher privileges (e.g., admin processes)
- Cannot terminate system-critical processes (Windows prevents this)
- Some games in exclusive full-screen mode may not be terminated reliably

### 8.2 Data Privacy

**Sensitive Data**:
- Email address (for OTP delivery)
- Blocklist (reveals user's distraction patterns)
- Challenge reasons (user's self-reflection text)

**Storage Security**:
- All data stored locally in `%APPDATA%` (not synced to cloud)
- JSON file has standard Windows file permissions (user-only access)
- No encryption (acceptable for this use case - not highly sensitive data)
- No telemetry or analytics (all data stays local)

**OTP Security**:
- OTPs stored temporarily in memory and settings file
- 5-minute expiration enforced
- Single-use (cleared after verification)
- Rate limiting (5 attempts per hour)
- No logging of OTP codes

### 8.3 Email Service Security

**EmailJS Configuration**:
- Public key, service ID, and template ID stored in settings.json
- These are not secret credentials (designed to be client-side)
- EmailJS rate limits prevent abuse
- User's email address is validated before sending

**Recommendations**:
- Use a dedicated EmailJS account for this app
- Configure EmailJS template to only send to verified email addresses
- Monitor EmailJS usage dashboard for suspicious activity

### 8.4 Startup Security

**Concern**: Auto-start could be exploited by malware to persist on system.

**Mitigations**:
- Use official Electron `app.setLoginItemSettings()` API (not registry hacks)
- User must explicitly enable "Start on Windows startup" in settings
- Startup entry is visible in Windows Task Manager → Startup tab
- User can disable startup from Task Manager or app settings

### 8.5 Permissions

**Required Permissions**:
- Read/write access to `%APPDATA%\desktop-app-blocker\` (for settings)
- Execute `tasklist` and `taskkill` commands (for process monitoring)
- Create system tray icon (for UI)
- Register startup entry (optional, user-controlled)

**Not Required**:
- Administrator privileges (app runs as normal user)
- Network access (except for OTP email sending)
- Access to other user data or system files


## 9. Performance Optimization

### 9.1 Process Monitoring Optimization

**Challenge**: Scanning all running processes every second could be expensive.

**Optimizations**:

1. **Efficient Parsing**: Use CSV format for tasklist output (easier to parse than table format)
   ```bash
   tasklist /FO CSV /NH
   ```

2. **Early Exit**: Stop checking once all enabled blocklist entries are matched
   ```typescript
   const matchedEntries = new Set<string>()
   for (const process of processes) {
     for (const entry of blocklist) {
       if (matchedEntries.has(entry.id)) continue  // Already matched
       if (matches(process.name, entry.executableName)) {
         matchedEntries.add(entry.id)
         await blockProcess(process, entry)
       }
     }
     if (matchedEntries.size === blocklist.length) break  // All matched
   }
   ```

3. **Regex Caching**: Cache compiled regex patterns for blocklist entries
   ```typescript
   private patternCache = new Map<string, RegExp>()
   
   private getPattern(pattern: string): RegExp {
     if (!this.patternCache.has(pattern)) {
       this.patternCache.set(pattern, this.patternToRegex(pattern))
     }
     return this.patternCache.get(pattern)!
   }
   ```

4. **Skip When Inactive**: Don't scan when master switch is off or in cooldown
   ```typescript
   if (!this.isEnabled || this.isInCooldown()) {
     return  // Skip scan entirely
   }
   ```

### 9.2 Memory Management

**Challenge**: Long-running Electron app could accumulate memory leaks.

**Mitigations**:

1. **Proper Cleanup**: Clear intervals and destroy windows on exit
   ```typescript
   destroy(): void {
     if (this.intervalId) {
       clearInterval(this.intervalId)
       this.intervalId = null
     }
     this.windowManager.destroy()
   }
   ```

2. **Limit Overlay Instances**: Only create one overlay window at a time
   ```typescript
   if (this.overlayWindow) {
     // Reuse existing window instead of creating new one
     this.overlayWindow.webContents.send('update-blocked-app', appName)
     return
   }
   ```

3. **Avoid Memory Leaks in Renderer**: Use proper event listener cleanup
   ```typescript
   // In renderer process
   window.addEventListener('beforeunload', () => {
     // Clean up event listeners
     ipcRenderer.removeAllListeners('blocked-app-name')
   })
   ```

### 9.3 Startup Performance

**Challenge**: App should start quickly and not delay Windows boot.

**Optimizations**:

1. **Lazy Loading**: Load settings asynchronously after app starts
   ```typescript
   app.whenReady().then(async () => {
     // Create tray icon immediately (fast)
     trayManager.create()
     
     // Load settings in background
     const settings = await storageManager.load()
     
     // Start monitoring after settings loaded
     if (settings.masterSwitchEnabled) {
       processMonitor.start()
     }
   })
   ```

2. **Hidden Startup**: Start minimized to tray (no window flash)
   ```typescript
   app.setLoginItemSettings({
     openAtLogin: true,
     openAsHidden: true  // Don't show window on startup
   })
   ```

3. **Defer Non-Critical Work**: Don't load settings window until user opens it
   ```typescript
   // Settings window is only created when user clicks "Open Settings"
   // Not created on app startup
   ```

### 9.4 Disk I/O Optimization

**Challenge**: Frequent saves could cause disk wear and performance issues.

**Optimizations**:

1. **Debounced Saves**: Wait 1 second after last change before saving
   ```typescript
   private saveTimeout: NodeJS.Timeout | null = null
   
   async updateSettings(updates: Partial<Settings>): Promise<void> {
     this.settings = { ...this.settings!, ...updates }
     
     // Debounce saves
     if (this.saveTimeout) {
       clearTimeout(this.saveTimeout)
     }
     
     this.saveTimeout = setTimeout(() => {
       this.save().catch(err => console.error('Save failed:', err))
     }, 1000)
   }
   ```

2. **Atomic Writes**: Write to temp file then rename (prevents corruption)
   ```typescript
   async save(): Promise<void> {
     const tempPath = `${this.settingsPath}.tmp`
     const data = JSON.stringify(this.settings, null, 2)
     
     await fs.writeFile(tempPath, data, 'utf-8')
     await fs.rename(tempPath, this.settingsPath)
   }
   ```

### 9.5 CPU Usage Optimization

**Target**: <1% CPU during idle, <5% during scan

**Measurements**:
- Process enumeration: ~10-20ms on typical system
- Pattern matching: <1ms per process
- Total scan cycle: ~50ms for 100 processes
- Overhead: ~5% CPU for 50ms every 1000ms = 0.25% average

**Optimizations**:
- Use efficient regex matching (compiled patterns)
- Avoid unnecessary string operations
- Use early exit strategies
- Skip scans when inactive


## 10. Cross-Platform Preparation

### 10.1 Platform Abstraction

**Goal**: Structure code to support macOS and Linux in the future without major refactoring.

**Strategy**: Abstract platform-specific operations into separate modules with a common interface.

**Current Implementation** (Windows only):

```
src/main/process-operations/
├── index.ts          # Platform detection and module loading
├── windows.ts        # Windows implementation (tasklist/taskkill)
├── types.ts          # Shared interface
└── (future)
    ├── macos.ts      # macOS implementation (ps/kill)
    └── linux.ts      # Linux implementation (ps/kill)
```

**Platform Detection**:

```typescript
export function getProcessOperations(): ProcessOperations {
  switch (process.platform) {
    case 'win32':
      return new WindowsProcessOperations()
    case 'darwin':
      throw new Error('macOS support not yet implemented')
    case 'linux':
      throw new Error('Linux support not yet implemented')
    default:
      throw new Error(`Unsupported platform: ${process.platform}`)
  }
}
```

### 10.2 Future macOS Implementation

**Process Enumeration**:
```bash
ps -A -o pid,comm
```

**Process Termination**:
```bash
kill -9 <pid>
```

**Startup Registration**:
- Use Electron `app.setLoginItemSettings()` (cross-platform)
- Or create Launch Agent plist file in `~/Library/LaunchAgents/`

**System Tray**:
- Electron `Tray` API is cross-platform (no changes needed)

**Data Storage**:
- Use `app.getPath('userData')` (cross-platform)
- macOS path: `~/Library/Application Support/desktop-app-blocker/`

### 10.3 Future Linux Implementation

**Process Enumeration**:
```bash
ps -A -o pid,comm
```

**Process Termination**:
```bash
kill -9 <pid>
```

**Startup Registration**:
- Create `.desktop` file in `~/.config/autostart/`
- Or use systemd user service

**System Tray**:
- Electron `Tray` API is cross-platform (no changes needed)
- Note: Some Linux desktop environments don't support system tray

**Data Storage**:
- Use `app.getPath('userData')` (cross-platform)
- Linux path: `~/.config/desktop-app-blocker/`

### 10.4 Cross-Platform Code Guidelines

**DO**:
- Use `path.join()` for file paths (not string concatenation)
- Use `app.getPath('userData')` for data directory
- Use Electron's cross-platform APIs (Tray, BrowserWindow, etc.)
- Use `process.platform` for platform detection
- Abstract platform-specific code into separate modules

**DON'T**:
- Hardcode Windows paths (e.g., `C:\Users\...`)
- Use Windows-specific APIs directly in shared code
- Assume file path separators (`\` vs `/`)
- Use platform-specific shell commands in shared code

**Example - Good**:
```typescript
import path from 'path'
import { app } from 'electron'

const dataDir = app.getPath('userData')
const settingsPath = path.join(dataDir, 'settings.json')
```

**Example - Bad**:
```typescript
const settingsPath = 'C:\\Users\\Username\\AppData\\Roaming\\desktop-app-blocker\\settings.json'
```

### 10.5 Platform-Specific Comments

**Guideline**: Mark Windows-only code with comments for future maintainers.

**Example**:
```typescript
// WINDOWS-ONLY: Uses tasklist command
// TODO: Implement macOS version using 'ps -A -o pid,comm'
async enumerate(): Promise<ProcessInfo[]> {
  const { stdout } = await execAsync('tasklist /FO CSV /NH')
  return this.parseTasklistOutput(stdout)
}
```


## 11. Deployment and Distribution

### 11.1 Build Configuration

**Build Tool**: Electron Forge or Electron Builder

**Target Platform**: Windows 10/11 (x64)

**Output Formats**:
- **Installer**: NSIS installer (.exe) for easy installation
- **Portable**: Standalone executable (no installation required)

**Example `package.json` configuration**:

```json
{
  "name": "desktop-app-blocker",
  "version": "1.0.0",
  "main": "dist/main/index.js",
  "scripts": {
    "start": "electron .",
    "build": "tsc && electron-builder",
    "dev": "tsc && electron . --dev"
  },
  "build": {
    "appId": "com.socialdetox.desktopappblocker",
    "productName": "Desktop App Blocker",
    "win": {
      "target": ["nsis", "portable"],
      "icon": "assets/icons/icon.ico"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": false,
      "createStartMenuShortcut": true
    },
    "files": [
      "dist/**/*",
      "assets/**/*",
      "package.json"
    ]
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.0.0",
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0"
  }
}
```

### 11.2 Installation Process

**NSIS Installer Flow**:
1. Welcome screen
2. License agreement (if applicable)
3. Installation directory selection
4. Installation progress
5. Completion screen with "Launch Desktop App Blocker" checkbox

**Post-Installation**:
- App starts minimized to system tray
- Settings window opens automatically on first launch
- User is prompted to configure blocklist and email

### 11.3 Update Strategy

**Manual Updates** (v1.0):
- User downloads new installer from website
- Installer detects existing installation and upgrades
- Settings are preserved (stored in AppData, not installation directory)

**Future: Auto-Updates**:
- Use Electron's `autoUpdater` module
- Check for updates on startup
- Download and install updates in background
- Notify user when update is ready

### 11.4 Uninstallation

**NSIS Uninstaller**:
- Removes application files from installation directory
- Removes Start Menu shortcut
- Removes startup registry entry (if enabled)
- **Preserves** user data in AppData (settings, blocklist)

**Manual Cleanup** (if user wants to remove all data):
- Delete `%APPDATA%\desktop-app-blocker\` folder

### 11.5 System Requirements

**Minimum Requirements**:
- Windows 10 (version 1809 or later)
- 100 MB free disk space
- 4 GB RAM
- Internet connection (for OTP email delivery only)

**Recommended Requirements**:
- Windows 11
- 200 MB free disk space
- 8 GB RAM

### 11.6 Distribution Channels

**Primary**:
- Direct download from project website
- GitHub Releases page

**Future**:
- Microsoft Store (requires UWP packaging)
- Chocolatey package manager
- Winget package manager


## 12. Development Workflow

### 12.1 Project Setup

**Prerequisites**:
- Node.js 18+ and npm
- Windows 10/11 (for development and testing)
- Git

**Initial Setup**:
```bash
# Clone repository
git clone <repository-url>
cd desktop-app-blocker

# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode
npm run dev
```

### 12.2 Development Mode

**Features**:
- Hot reload for renderer processes
- DevTools enabled by default
- Detailed console logging
- Skip startup delay

**Implementation**:
```typescript
const isDev = process.argv.includes('--dev')

if (isDev) {
  // Enable DevTools
  overlayWindow.webContents.openDevTools()
  
  // Verbose logging
  console.log('[DEV] Process monitor started')
  
  // Shorter scan interval for testing (500ms instead of 1s)
  this.intervalId = setInterval(() => this.scan(), 500)
}
```

### 12.3 Build Process

**TypeScript Compilation**:
```bash
npm run build
```

**Output Structure**:
```
dist/
├── main/
│   ├── index.js
│   ├── process-monitor.js
│   ├── process-operations/
│   └── ...
├── renderer/
│   ├── overlay/
│   └── settings/
└── preload/
    ├── overlay.js
    └── settings.js
```

**Electron Packaging**:
```bash
npm run package
```

**Output**: `out/` directory with packaged application

### 12.4 Testing Workflow

**Unit Tests**:
```bash
npm run test
```

**Integration Tests**:
```bash
npm run test:integration
```

**Manual Testing**:
```bash
npm run dev
# Follow manual testing checklist in section 7.3
```

### 12.5 Code Organization

**File Naming Conventions**:
- Kebab-case for files: `process-monitor.ts`, `window-manager.ts`
- PascalCase for classes: `ProcessMonitor`, `WindowManager`
- camelCase for functions and variables: `startMonitoring()`, `isEnabled`

**Import Order**:
1. Node.js built-in modules
2. Electron modules
3. Third-party modules
4. Local modules

**Example**:
```typescript
import fs from 'fs/promises'
import path from 'path'
import { app, BrowserWindow } from 'electron'
import { ProcessOperations } from './process-operations'
import { StorageManager } from './storage-manager'
```

### 12.6 Debugging

**Main Process Debugging**:
- Use `console.log()` for basic debugging
- Use VS Code debugger with launch configuration:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Electron Main",
  "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/electron",
  "program": "${workspaceFolder}/dist/main/index.js",
  "protocol": "inspector"
}
```

**Renderer Process Debugging**:
- Use Chrome DevTools (automatically opened in dev mode)
- Use `console.log()` in renderer code
- Inspect IPC messages in DevTools Network tab

**Process Monitoring Debugging**:
- Log all process enumeration results
- Log all pattern matches
- Log all termination attempts
- Use `--dev` flag for verbose output


## 13. Known Limitations and Future Enhancements

### 13.1 Known Limitations

**Process Termination**:
- Cannot terminate processes running with administrator privileges
- Cannot terminate system-critical processes (Windows prevents this)
- Some games in exclusive full-screen mode may not be blocked reliably
- Process termination is detectable by sophisticated apps (could be circumvented)

**Always-On-Top Overlay**:
- May not appear above some full-screen games using exclusive mode
- User with technical knowledge could force-close overlay via Task Manager
- Overlay can be bypassed by switching to another virtual desktop (Windows 10+)

**Pattern Matching**:
- Wildcard patterns are simple (only `*` supported, not full regex)
- Cannot match based on process path or command-line arguments
- Cannot distinguish between multiple apps with same executable name

**Platform Support**:
- Windows only (macOS and Linux not yet supported)
- Requires Windows 10 version 1809 or later

**Security**:
- Settings file is not encrypted (readable by user or malware)
- No protection against user modifying settings.json directly
- No protection against user uninstalling the app

### 13.2 Future Enhancements

**Phase 1 (v1.1)**:
- [ ] Add statistics tracking (how many times each app was blocked)
- [ ] Add daily/weekly reports showing blocking patterns
- [ ] Add scheduling (block only during certain hours)
- [ ] Add whitelist mode (block all except whitelisted apps)

**Phase 2 (v1.2)**:
- [ ] Add macOS support
- [ ] Add Linux support
- [ ] Add auto-update functionality
- [ ] Add cloud sync for settings (optional)

**Phase 3 (v2.0)**:
- [ ] Add website blocking (integrate with browser extension)
- [ ] Add focus sessions (Pomodoro timer integration)
- [ ] Add productivity analytics dashboard
- [ ] Add team/family sharing (parent controls)

**Advanced Features**:
- [ ] Machine learning to detect new distracting apps automatically
- [ ] Integration with calendar apps (auto-enable during meetings)
- [ ] Integration with productivity tools (Todoist, Notion, etc.)
- [ ] Browser extension communication (unified blocking across desktop and web)

### 13.3 Accessibility Improvements

**Current State**: Basic keyboard navigation in settings window

**Future Improvements**:
- [ ] Full screen reader support (ARIA labels, announcements)
- [ ] High contrast mode support
- [ ] Keyboard shortcuts for common actions
- [ ] Customizable font sizes
- [ ] Voice control integration (Windows Speech Recognition)

### 13.4 Performance Improvements

**Current State**: 1-second polling interval, <50MB RAM, <1% CPU

**Future Improvements**:
- [ ] Event-driven monitoring (Windows WMI events instead of polling)
- [ ] Adaptive scan interval (faster when apps are launching, slower when idle)
- [ ] Process tree analysis (block child processes automatically)
- [ ] GPU acceleration for overlay rendering

### 13.5 User Experience Improvements

**Current State**: Basic settings UI, angry cat overlay

**Future Improvements**:
- [ ] Onboarding wizard for first-time users
- [ ] Preset blocklists (social media, games, messaging, etc.)
- [ ] Import/export blocklist
- [ ] Multiple profiles (work, study, personal)
- [ ] Customizable cat character (different emotions, animations)
- [ ] Sound effects and notifications
- [ ] Motivational quotes and tips


## 14. Dependencies and Technology Stack

### 14.1 Core Dependencies

**Runtime**:
- **Electron** (^28.0.0): Desktop application framework
- **Node.js** (18+): JavaScript runtime (bundled with Electron)

**Development**:
- **TypeScript** (^5.0.0): Type-safe JavaScript
- **Vitest** (^1.0.0): Unit testing framework
- **Playwright** (^1.40.0): Integration testing framework

**Build Tools**:
- **Electron Builder** (^24.0.0): Application packaging and distribution
- **esbuild** or **webpack**: Module bundling (if needed)

### 14.2 Shared Code with Browser Extension

**Reusable Components** (from `social-detox/src/`):

1. **Disable Challenge System**:
   - `disable-protection/challenge-modal.ts`
   - `disable-protection/steps/*.ts`
   - `disable-protection/challenge-session.ts`
   - `disable-protection/otp-service.ts`
   - `disable-protection/types.ts`

2. **Cat Character**:
   - `cat3d.ts` or `cat-realistic.ts`
   - `assets/sprites.ts`

3. **Utilities**:
   - Email validation
   - Lie detection logic
   - Math problem generation

**Adaptation Strategy**:
- Copy shared code to `src/renderer/shared/` directory
- Adapt browser-specific APIs (e.g., `chrome.storage` → Electron IPC)
- Keep styling consistent (reuse CSS files)

### 14.3 External Services

**EmailJS** (https://www.emailjs.com/):
- Purpose: OTP email delivery
- Free tier: 200 emails/month
- No backend required
- Configuration: Service ID, Template ID, Public Key

**Alternative Email Services** (future):
- SendGrid
- Mailgun
- AWS SES
- Custom SMTP server

### 14.4 Development Tools

**Code Editor**: VS Code (recommended)

**VS Code Extensions**:
- ESLint
- Prettier
- TypeScript and JavaScript Language Features
- Electron Debug

**Version Control**: Git

**Package Manager**: npm (or yarn/pnpm)

### 14.5 Dependency Management

**Security**:
- Run `npm audit` regularly to check for vulnerabilities
- Keep Electron updated (security patches)
- Pin dependency versions in `package.json`

**Updates**:
- Review Electron release notes before upgrading
- Test thoroughly after dependency updates
- Use `npm outdated` to check for updates

**Bundle Size**:
- Electron apps are large (~150MB including runtime)
- Minimize additional dependencies
- Use tree-shaking for unused code

