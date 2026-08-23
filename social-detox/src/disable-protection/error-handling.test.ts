/**
 * Error Handling Tests for Disable Protection Feature
 * 
 * Tests various error scenarios to ensure proper user feedback and logging.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { OTPService } from './otp-service'
import * as ChallengeSession from './challenge-session'
import browser from 'webextension-polyfill'

// Mock browser storage
vi.mock('webextension-polyfill', () => ({
  default: {
    storage: {
      local: {
        get: vi.fn(),
        set: vi.fn(),
        remove: vi.fn()
      }
    }
  }
}))

// Mock fetch
global.fetch = vi.fn()

describe('OTP Service Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('should handle missing email configuration', async () => {
    // Mock empty email config
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      emailServiceConfig: {
        serviceId: '',
        templateId: '',
        publicKey: ''
      }
    })

    const result = await OTPService.sendOTP('test@gmail.com')

    expect(result.success).toBe(false)
    expect(result.error).toContain('not configured')
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('[OTPService]'),
      expect.stringContaining('not configured')
    )
  })

  it('should handle network errors', async () => {
    // Mock valid config
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      emailServiceConfig: {
        serviceId: 'test-service',
        templateId: 'test-template',
        publicKey: 'test-key'
      },
      otpRateLimit: null
    })

    // Mock network error
    vi.mocked(global.fetch).mockRejectedValue(new TypeError('Failed to fetch'))

    const result = await OTPService.sendOTP('test@gmail.com')

    expect(result.success).toBe(false)
    expect(result.error).toContain('Network error')
    expect(console.error).toHaveBeenCalled()
  })

  it('should handle rate limit exceeded', async () => {
    // Mock rate limit exceeded
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      otpRateLimit: {
        attempts: 5,
        resetAt: Date.now() + 30 * 60 * 1000 // 30 minutes from now
      }
    })

    const result = await OTPService.sendOTP('test@gmail.com')

    expect(result.success).toBe(false)
    expect(result.error).toContain('Too many attempts')
    expect(result.error).toContain('30 minutes')
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('[OTPService]'),
      expect.stringContaining('Rate limit exceeded')
    )
  })

  it('should handle expired OTP', async () => {
    // Mock expired OTP
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      otpData: {
        code: '123456',
        createdAt: Date.now() - 10 * 60 * 1000, // 10 minutes ago
        expiresAt: Date.now() - 5 * 60 * 1000, // 5 minutes ago (expired)
        attemptsRemaining: 4
      }
    })

    const result = await OTPService.verify('123456')

    expect(result.valid).toBe(false)
    expect(result.error).toContain('expired')
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('[OTPService]'),
      expect.stringContaining('expired')
    )
  })

  it('should handle incorrect OTP', async () => {
    // Mock valid OTP
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      otpData: {
        code: '123456',
        createdAt: Date.now(),
        expiresAt: Date.now() + 5 * 60 * 1000,
        attemptsRemaining: 4
      }
    })

    const result = await OTPService.verify('654321')

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Incorrect')
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('[OTPService]'),
      expect.stringContaining('Incorrect')
    )
  })

  it('should handle missing OTP data', async () => {
    // Mock no OTP data
    vi.mocked(browser.storage.local.get).mockResolvedValue({})

    const result = await OTPService.verify('123456')

    expect(result.valid).toBe(false)
    expect(result.error).toContain('No verification code found')
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('[OTPService]'),
      expect.stringContaining('No OTP data found')
    )
  })

  it('should log successful operations', async () => {
    // Mock valid config and rate limit
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      emailServiceConfig: {
        serviceId: 'test-service',
        templateId: 'test-template',
        publicKey: 'test-key'
      },
      otpRateLimit: null
    })

    // Mock successful fetch
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      text: async () => 'OK'
    } as Response)

    await OTPService.sendOTP('test@gmail.com')

    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('[OTPService]'),
      expect.stringContaining('Attempting to send OTP')
    )
    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('[OTPService]'),
      expect.stringContaining('Email sent successfully')
    )
  })
})

describe('Challenge Session Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('should handle corrupted session data', async () => {
    // Mock corrupted session
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      challengeSession: {
        currentStep: 'invalid', // Should be a number
        completedSteps: 'not-an-array'
      }
    })

    const session = await ChallengeSession.load()

    expect(session).toBeNull()
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('[ChallengeSession]'),
      expect.stringContaining('Invalid session structure')
    )
  })

  it('should handle expired session', async () => {
    // Mock expired session
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      challengeSession: {
        startedAt: Date.now() - 20 * 60 * 1000, // 20 minutes ago
        currentStep: 2,
        completedSteps: [1],
        expiresAt: Date.now() - 10 * 60 * 1000 // 10 minutes ago (expired)
      }
    })

    const session = await ChallengeSession.load()

    expect(session).toBeNull()
    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('[ChallengeSession]'),
      expect.stringContaining('Session expired')
    )
  })

  it('should log session operations', async () => {
    // Mock valid session
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      challengeSession: {
        startedAt: Date.now(),
        currentStep: 2,
        completedSteps: [1],
        expiresAt: Date.now() + 10 * 60 * 1000
      }
    })

    await ChallengeSession.load()

    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('[ChallengeSession]'),
      expect.stringContaining('Loaded session')
    )
  })

  it('should handle storage errors gracefully', async () => {
    // Mock storage error
    vi.mocked(browser.storage.local.get).mockRejectedValue(new Error('Storage error'))

    const session = await ChallengeSession.load()

    expect(session).toBeNull()
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('[ChallengeSession]'),
      expect.stringContaining('Failed to load session')
    )
  })
})

describe('Error Logging', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('should mask email addresses in logs', async () => {
    vi.mocked(browser.storage.local.get).mockResolvedValue({
      emailServiceConfig: {
        serviceId: 'test',
        templateId: 'test',
        publicKey: 'test'
      },
      otpRateLimit: null
    })

    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      text: async () => 'OK'
    } as Response)

    await OTPService.sendOTP('john.doe@gmail.com')

    // Check that email is masked in logs
    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('[OTPService]'),
      expect.stringContaining('jo***')
    )
    expect(console.log).not.toHaveBeenCalledWith(
      expect.anything(),
      expect.stringContaining('john.doe@gmail.com')
    )
  })

  it('should include timestamps in session logs', async () => {
    vi.mocked(browser.storage.local.get).mockResolvedValue({})

    await ChallengeSession.save({ currentStep: 1 })

    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('[ChallengeSession]'),
      expect.objectContaining({
        expiresAt: expect.any(String)
      })
    )
  })
})
