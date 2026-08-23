/**
 * Shared type definitions for Desktop App Blocker
 */

/**
 * Blocklist entry representing a blocked application
 */
export interface BlocklistEntry {
  id: string;              // Unique identifier (UUID)
  label: string;           // Display name (e.g., "WhatsApp")
  executableName: string;  // Executable pattern (e.g., "WhatsApp.exe", "game*.exe")
  enabled: boolean;        // Whether this entry is active
}

/**
 * Application settings
 */
export interface Settings {
  masterSwitchEnabled: boolean;
  blocklist: BlocklistEntry[];
  email?: string;
  cooldownDuration: number;  // milliseconds
  startOnBoot: boolean;
  emailServiceConfig?: {
    serviceId: string;
    templateId: string;
    publicKey: string;
  };
}

/**
 * Process information
 */
export interface ProcessInfo {
  name: string;  // Executable name (e.g., "WhatsApp.exe")
  pid: number;   // Process ID
}
