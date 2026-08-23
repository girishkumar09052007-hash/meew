/**
 * Process Operations Type Definitions
 * 
 * This module defines the interfaces for platform-specific process operations.
 * These abstractions enable cross-platform support by allowing different
 * implementations for Windows, macOS, and Linux.
 * 
 * Requirements: 1.2, 1.3, 3.1, 3.2, 18.1
 */

/**
 * Information about a running process
 */
export interface ProcessInfo {
  /** Executable name (e.g., "WhatsApp.exe", "chrome.exe") */
  name: string
  
  /** Process ID (PID) used for termination */
  pid: number
}

/**
 * Platform-specific process operations interface
 * 
 * Implementations of this interface provide platform-specific logic for:
 * - Enumerating running processes
 * - Terminating processes by PID
 * 
 * Platform-specific implementations:
 * - Windows: Uses tasklist and taskkill commands
 * - macOS: TODO - Will use ps and kill commands
 * - Linux: TODO - Will use ps and kill commands
 */
export interface ProcessOperations {
  /**
   * Get list of currently running processes
   * 
   * @returns Promise resolving to array of ProcessInfo objects
   * @throws Error if process enumeration fails
   * 
   * Requirements: 1.2, 1.3
   */
  enumerate(): Promise<ProcessInfo[]>
  
  /**
   * Terminate a process by its PID
   * 
   * @param pid - Process ID to terminate
   * @returns Promise that resolves when termination is complete
   * @throws Error if process termination fails
   * 
   * Requirements: 3.1, 3.2
   */
  terminate(pid: number): Promise<void>
}
