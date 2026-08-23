/**
 * Platform Detection Module
 * 
 * This module provides a factory function that returns the appropriate
 * platform-specific process operations implementation based on the current
 * operating system.
 * 
 * Currently supported platforms:
 * - Windows (win32): Uses WindowsProcessOperations
 * 
 * Future platform support:
 * - macOS (darwin): TODO - Implement MacOSProcessOperations
 * - Linux (linux): TODO - Implement LinuxProcessOperations
 * 
 * Requirements: 18.1, 18.4
 */

import type { ProcessOperations } from './types'
import { WindowsProcessOperations } from './windows'

/**
 * Get platform-specific process operations implementation
 * 
 * This factory function detects the current platform using process.platform
 * and returns the appropriate ProcessOperations implementation.
 * 
 * @returns ProcessOperations implementation for the current platform
 * @throws Error if the current platform is not supported
 * 
 * Requirements: 18.1, 18.4
 * 
 * @example
 * ```typescript
 * const processOps = getProcessOperations()
 * const processes = await processOps.enumerate()
 * await processOps.terminate(1234)
 * ```
 */
export function getProcessOperations(): ProcessOperations {
  const platform = process.platform
  
  switch (platform) {
    case 'win32':
      // Windows platform - use tasklist and taskkill commands
      return new WindowsProcessOperations()
    
    case 'darwin':
      // macOS platform - not yet implemented
      throw new Error(
        'macOS support is not yet implemented. ' +
        'The Desktop App Blocker currently only supports Windows. ' +
        'macOS support is planned for a future release.'
      )
    
    case 'linux':
      // Linux platform - not yet implemented
      throw new Error(
        'Linux support is not yet implemented. ' +
        'The Desktop App Blocker currently only supports Windows. ' +
        'Linux support is planned for a future release.'
      )
    
    default:
      // Unknown/unsupported platform
      throw new Error(
        `Unsupported platform: ${platform}. ` +
        'The Desktop App Blocker currently only supports Windows (win32). ' +
        'Supported platforms: win32'
      )
  }
}

// Re-export types for convenience
export type { ProcessOperations, ProcessInfo } from './types'
