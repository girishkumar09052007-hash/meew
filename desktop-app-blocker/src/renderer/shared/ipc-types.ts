/**
 * IPC message type definitions and channel names for Desktop App Blocker
 * 
 * This file defines the contract between main and renderer processes.
 */

import type { Settings, BlocklistEntry } from '../../types';

// ============================================================================
// IPC Channel Names (Constants)
// ============================================================================

/**
 * Main → Renderer channels
 */
export const IPC_CHANNELS = {
  // Overlay channels
  BLOCK_DETECTED: 'block-detected',
  BLOCKED_APP_NAME: 'blocked-app-name',
  UPDATE_BLOCKED_APP: 'update-blocked-app',
  
  // Settings channels
  SETTINGS_LOADED: 'settings-loaded',
  SETTINGS_UPDATED: 'settings-updated',
  
  // Cooldown channels
  COOLDOWN_UPDATED: 'cooldown-updated',
  COOLDOWN_ENDED: 'cooldown-ended',
  
  // Error channels
  ERROR_NOTIFICATION: 'error-notification',
} as const;

/**
 * Renderer → Main channels
 */
export const IPC_COMMANDS = {
  // Challenge commands
  DISABLE_CHALLENGE_COMPLETED: 'disable-challenge-completed',
  DISABLE_CHALLENGE_CANCELLED: 'disable-challenge-cancelled',
  
  // Settings commands
  GET_SETTINGS: 'get-settings',
  SAVE_SETTINGS: 'save-settings',
  
  // Blocklist commands
  ADD_BLOCKLIST_ENTRY: 'add-blocklist-entry',
  REMOVE_BLOCKLIST_ENTRY: 'remove-blocklist-entry',
  TOGGLE_BLOCKLIST_ENTRY: 'toggle-blocklist-entry',
  
  // Master switch commands
  TOGGLE_MASTER_SWITCH: 'toggle-master-switch',
  
  // Cooldown commands
  MANUALLY_REENABLE: 'manually-reenable',
  GET_COOLDOWN_STATUS: 'get-cooldown-status',
  
  // Email/OTP commands
  SEND_OTP_EMAIL: 'send-otp-email',
  
  // Startup commands
  SET_STARTUP_ENABLED: 'set-startup-enabled',
} as const;

// ============================================================================
// Main → Renderer Message Types
// ============================================================================

/**
 * Sent when a blocked application is detected and terminated
 */
export interface BlockDetectedMessage {
  appName: string;
  timestamp: number;
}

/**
 * Sent to overlay window with the name of the blocked app
 */
export interface BlockedAppNameMessage {
  appName: string;
}

/**
 * Sent to update the blocked app name in an existing overlay
 */
export interface UpdateBlockedAppMessage {
  appName: string;
}

/**
 * Sent to settings window with current settings
 */
export interface SettingsLoadedMessage {
  settings: Settings;
}

/**
 * Sent when settings are updated (to refresh UI)
 */
export interface SettingsUpdatedMessage {
  settings: Settings;
}

/**
 * Sent periodically to update cooldown remaining time
 */
export interface CooldownUpdatedMessage {
  remainingMs: number;
  expiresAt: number;
}

/**
 * Sent when cooldown period ends
 */
export interface CooldownEndedMessage {
  timestamp: number;
}

/**
 * Sent when an error occurs that should be shown to the user
 */
export interface ErrorNotificationMessage {
  message: string;
  title?: string;
}

// ============================================================================
// Renderer → Main Message Types
// ============================================================================

/**
 * Sent when user successfully completes the disable challenge
 */
export interface DisableChallengeCompletedMessage {
  reason: string;
  timestamp: number;
}

/**
 * Sent when user cancels the disable challenge
 */
export interface DisableChallengeCancel ledMessage {
  timestamp: number;
}

/**
 * Request to get current settings
 */
export interface GetSettingsRequest {
  // No payload needed
}

/**
 * Response containing current settings
 */
export interface GetSettingsResponse {
  settings: Settings;
  success: boolean;
}

/**
 * Request to save updated settings
 */
export interface SaveSettingsRequest {
  settings: Partial<Settings>;
}

/**
 * Response after saving settings
 */
export interface SaveSettingsResponse {
  success: boolean;
  error?: string;
}

/**
 * Request to add a new blocklist entry
 */
export interface AddBlocklistEntryRequest {
  label: string;
  executableName: string;
  enabled?: boolean;
}

/**
 * Response after adding blocklist entry
 */
export interface AddBlocklistEntryResponse {
  success: boolean;
  entry?: BlocklistEntry;
  error?: string;
}

/**
 * Request to remove a blocklist entry
 */
export interface RemoveBlocklistEntryRequest {
  id: string;
}

/**
 * Response after removing blocklist entry
 */
export interface RemoveBlocklistEntryResponse {
  success: boolean;
  error?: string;
}

/**
 * Request to toggle a blocklist entry's enabled state
 */
export interface ToggleBlocklistEntryRequest {
  id: string;
}

/**
 * Response after toggling blocklist entry
 */
export interface ToggleBlocklistEntryResponse {
  success: boolean;
  entry?: BlocklistEntry;
  error?: string;
}

/**
 * Request to toggle the master switch
 */
export interface ToggleMasterSwitchRequest {
  enabled?: boolean; // If provided, set to this value; otherwise toggle
}

/**
 * Response after toggling master switch
 */
export interface ToggleMasterSwitchResponse {
  success: boolean;
  enabled: boolean;
  error?: string;
}

/**
 * Request to manually re-enable blocking (end cooldown early)
 */
export interface ManuallyReenableRequest {
  timestamp: number;
}

/**
 * Response after manually re-enabling
 */
export interface ManuallyReenableResponse {
  success: boolean;
  error?: string;
}

/**
 * Request to get current cooldown status
 */
export interface GetCooldownStatusRequest {
  // No payload needed
}

/**
 * Response with cooldown status
 */
export interface GetCooldownStatusResponse {
  isActive: boolean;
  remainingMs: number;
  expiresAt: number | null;
}

/**
 * Request to send OTP email
 */
export interface SendOtpEmailRequest {
  email: string;
  otp: string;
}

/**
 * Response after sending OTP email
 */
export interface SendOtpEmailResponse {
  success: boolean;
  error?: string;
}

/**
 * Request to enable/disable startup on boot
 */
export interface SetStartupEnabledRequest {
  enabled: boolean;
}

/**
 * Response after setting startup enabled
 */
export interface SetStartupEnabledResponse {
  success: boolean;
  error?: string;
}

// ============================================================================
// Type Guards
// ============================================================================

/**
 * Type guard to check if a channel name is valid
 */
export function isValidChannel(channel: string): channel is keyof typeof IPC_CHANNELS {
  return Object.values(IPC_CHANNELS).includes(channel as any);
}

/**
 * Type guard to check if a command name is valid
 */
export function isValidCommand(command: string): command is keyof typeof IPC_COMMANDS {
  return Object.values(IPC_COMMANDS).includes(command as any);
}

// ============================================================================
// Preload API Type Definitions
// ============================================================================

/**
 * API exposed to renderer processes via contextBridge
 * This defines the shape of window.electronAPI
 */
export interface ElectronAPI {
  // Overlay API
  onBlockedAppName: (callback: (appName: string) => void) => void;
  onUpdateBlockedApp: (callback: (appName: string) => void) => void;
  sendChallengeCompleted: (reason: string) => void;
  sendChallengeCancelled: () => void;
  
  // Settings API
  getSettings: () => Promise<GetSettingsResponse>;
  saveSettings: (settings: Partial<Settings>) => Promise<SaveSettingsResponse>;
  onSettingsLoaded: (callback: (settings: Settings) => void) => void;
  onSettingsUpdated: (callback: (settings: Settings) => void) => void;
  
  // Blocklist API
  addBlocklistEntry: (label: string, executableName: string, enabled?: boolean) => Promise<AddBlocklistEntryResponse>;
  removeBlocklistEntry: (id: string) => Promise<RemoveBlocklistEntryResponse>;
  toggleBlocklistEntry: (id: string) => Promise<ToggleBlocklistEntryResponse>;
  
  // Master switch API
  toggleMasterSwitch: (enabled?: boolean) => Promise<ToggleMasterSwitchResponse>;
  
  // Cooldown API
  manuallyReenable: () => Promise<ManuallyReenableResponse>;
  getCooldownStatus: () => Promise<GetCooldownStatusResponse>;
  onCooldownUpdated: (callback: (remainingMs: number, expiresAt: number) => void) => void;
  onCooldownEnded: (callback: () => void) => void;
  
  // Email/OTP API
  sendOtpEmail: (email: string, otp: string) => Promise<SendOtpEmailResponse>;
  
  // Startup API
  setStartupEnabled: (enabled: boolean) => Promise<SetStartupEnabledResponse>;
  
  // Error handling
  onError: (callback: (message: string, title?: string) => void) => void;
}

/**
 * Extend the Window interface to include electronAPI
 */
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
