/**
 * Platform Detection Module Tests
 * 
 * Tests for the getProcessOperations() factory function to ensure
 * correct platform detection and error handling.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { getProcessOperations } from './index'
import { WindowsProcessOperations } from './windows'

describe('getProcessOperations', () => {
  let originalPlatform: string
  
  beforeEach(() => {
    // Save original platform
    originalPlatform = process.platform
  })
  
  afterEach(() => {
    // Restore original platform
    Object.defineProperty(process, 'platform', {
      value: originalPlatform,
      writable: true,
      configurable: true
    })
  })
  
  it('should return WindowsProcessOperations for win32 platform', () => {
    // Mock process.platform to be win32
    Object.defineProperty(process, 'platform', {
      value: 'win32',
      writable: true,
      configurable: true
    })
    
    const processOps = getProcessOperations()
    
    expect(processOps).toBeInstanceOf(WindowsProcessOperations)
  })
  
  it('should throw descriptive error for macOS (darwin) platform', () => {
    // Mock process.platform to be darwin
    Object.defineProperty(process, 'platform', {
      value: 'darwin',
      writable: true,
      configurable: true
    })
    
    expect(() => getProcessOperations()).toThrow(
      'macOS support is not yet implemented'
    )
    expect(() => getProcessOperations()).toThrow(
      'currently only supports Windows'
    )
    expect(() => getProcessOperations()).toThrow(
      'planned for a future release'
    )
  })
  
  it('should throw descriptive error for Linux platform', () => {
    // Mock process.platform to be linux
    Object.defineProperty(process, 'platform', {
      value: 'linux',
      writable: true,
      configurable: true
    })
    
    expect(() => getProcessOperations()).toThrow(
      'Linux support is not yet implemented'
    )
    expect(() => getProcessOperations()).toThrow(
      'currently only supports Windows'
    )
    expect(() => getProcessOperations()).toThrow(
      'planned for a future release'
    )
  })
  
  it('should throw descriptive error for unknown platform', () => {
    // Mock process.platform to be an unknown value
    Object.defineProperty(process, 'platform', {
      value: 'freebsd',
      writable: true,
      configurable: true
    })
    
    expect(() => getProcessOperations()).toThrow(
      'Unsupported platform: freebsd'
    )
    expect(() => getProcessOperations()).toThrow(
      'currently only supports Windows'
    )
    expect(() => getProcessOperations()).toThrow(
      'Supported platforms: win32'
    )
  })
})
