/**
 * Unit tests for OTP Service
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { OTPService } from '../../src/disable-protection/otp-service'
import type { OTPData, OTPRateLimit, EmailServiceConfig } from '../../src/disable-protection/types'

// Mock webextension-polyfill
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

// Import the mocked module to get access to the mock functions
import browser from 'webextension-polyfill'
const mockStorage = browser.storage

// Mock fetch
global.fetch = vi.fn()

describe('OTPService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockStorage.local.get.mockResolvedValue({})
    mockStorage.local.set.mockResolvedValue(undefined)
    mockStorage.local.remove.mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('generate', () => {
    it('should generate a 6-digit numeric code', () => {
      const code = OTPService.generate()
      expect(code).toMatch(/^\d{6}$/)
      expect(code.length).toBe(6)
    })

    it('should generate different codes on multiple calls', () => {
      const codes = new Set()
      for (let i = 0; i < 100; i++) {
        codes.add(OTPService.generate())
      }
      // With 100 attempts, we should get at least 90 unique codes (allowing for some collisions)
      expect(codes.size).toBeGreaterThan(90)
    })

    it('should generate codes in valid range (100000-999999)', () => {
      for (let i = 0; i < 50; i++) {
        const code = OTPService.generate()
        const num = parseInt(code)
        expect(num).toBeGreaterThanOrEqual(100000)
        expect(num).toBeLessThanOrEqual(999999)
      }
    })
  })

  describe('sendOTP', () => {
    const testEmail = 'test@gmail.com'

    beforeEach(() => {
      // Mock email service config
      mockStorage.local.get.mockImplementation((key) => {
        if (key === 'emailServiceConfig') {
          return Promise.resolve({
            emailServiceConfig: {
              serviceId: 'test_service',
              templateId: 'test_template',
              publicKey: 'test_key'
            } as EmailServiceConfig
          })
        }
        return Promise.resolve({})
      })

      // Mock successful fetch
      ;(global.fetch as any).mockResolvedValue({
        ok: true,
        status: 200
      })
    })

    it('should generate and store OTP with correct expiration', async () => {
      const result = await OTPService.sendOTP(testEmail)

      expect(result.success).toBe(true)
      
      // Find the call that sets otpData (first call is rate limit, second is OTP)
      const otpSetCall = mockStorage.local.set.mock.calls.find(call => call[0].otpData)
      expect(otpSetCall).toBeDefined()
      
      const otpData = otpSetCall![0].otpData as OTPData
      expect(otpData.code).toMatch(/^\d{6}$/)
      expect(otpData.createdAt).toBeTypeOf('number')
      expect(otpData.expiresAt).toBeTypeOf('number')
      expect(otpData.attemptsRemaining).toBe(4)
      
      // Verify expiration is 5 minutes from creation
      expect(otpData.expiresAt - otpData.createdAt).toBe(5 * 60 * 1000)
    })

    it('should send email via EmailJS API', async () => {
      await OTPService.sendOTP(testEmail)

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.emailjs.com/api/v1.0/email/send',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: expect.stringContaining('test_service')
        })
      )

      const fetchCall = (global.fetch as any).mock.calls[0]
      const body = JSON.parse(fetchCall[1].body)
      expect(body.service_id).toBe('test_service')
      expect(body.template_id).toBe('test_template')
      expect(body.user_id).toBe('test_key')
      expect(body.template_params.to_email).toBe(testEmail)
      expect(body.template_params.otp_code).toMatch(/^\d{6}$/)
      expect(body.template_params.expiry_minutes).toBe('5')
    })

    it('should return error when email service is not configured', async () => {
      mockStorage.local.get.mockImplementation((key) => {
        if (key === 'emailServiceConfig') {
          return Promise.resolve({})
        }
        return Promise.resolve({})
      })

      const result = await OTPService.sendOTP(testEmail)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to send email')
    })

    it('should return error when email sending fails', async () => {
      ;(global.fetch as any).mockResolvedValue({
        ok: false,
        status: 400,
        text: () => Promise.resolve('Bad request')
      })

      const result = await OTPService.sendOTP(testEmail)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to send email')
    })

    it('should return error when network request fails', async () => {
      ;(global.fetch as any).mockRejectedValue(new Error('Network error'))

      const result = await OTPService.sendOTP(testEmail)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to send email')
    })

    it('should respect rate limiting', async () => {
      // Mock rate limit exceeded
      mockStorage.local.get.mockImplementation((key) => {
        if (key === 'otpRateLimit') {
          return Promise.resolve({
            otpRateLimit: {
              attempts: 5,
              resetAt: Date.now() + 30 * 60 * 1000 // 30 minutes from now
            } as OTPRateLimit
          })
        }
        if (key === 'emailServiceConfig') {
          return Promise.resolve({
            emailServiceConfig: {
              serviceId: 'test_service',
              templateId: 'test_template',
              publicKey: 'test_key'
            }
          })
        }
        return Promise.resolve({})
      })

      const result = await OTPService.sendOTP(testEmail)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Too many attempts')
      expect(result.error).toContain('30 minutes')
      expect(global.fetch).not.toHaveBeenCalled()
    })
  })

  describe('verify', () => {
    it('should return valid for correct OTP', async () => {
      const testCode = '123456'
      mockStorage.local.get.mockResolvedValue({
        otpData: {
          code: testCode,
          createdAt: Date.now(),
          expiresAt: Date.now() + 5 * 60 * 1000,
          attemptsRemaining: 5
        } as OTPData
      })

      const result = await OTPService.verify(testCode)

      expect(result.valid).toBe(true)
      expect(result.error).toBeUndefined()
      expect(mockStorage.local.remove).toHaveBeenCalledWith('otpData')
    })

    it('should return error for incorrect OTP', async () => {
      mockStorage.local.get.mockResolvedValue({
        otpData: {
          code: '123456',
          createdAt: Date.now(),
          expiresAt: Date.now() + 5 * 60 * 1000,
          attemptsRemaining: 5
        } as OTPData
      })

      const result = await OTPService.verify('654321')

      expect(result.valid).toBe(false)
      expect(result.error).toContain('Incorrect code')
      expect(mockStorage.local.remove).not.toHaveBeenCalled()
    })

    it('should return error for expired OTP', async () => {
      mockStorage.local.get.mockResolvedValue({
        otpData: {
          code: '123456',
          createdAt: Date.now() - 10 * 60 * 1000,
          expiresAt: Date.now() - 5 * 60 * 1000, // Expired 5 minutes ago
          attemptsRemaining: 5
        } as OTPData
      })

      const result = await OTPService.verify('123456')

      expect(result.valid).toBe(false)
      expect(result.error).toContain('Code expired')
      expect(mockStorage.local.remove).toHaveBeenCalledWith('otpData')
    })

    it('should return error when no OTP exists', async () => {
      mockStorage.local.get.mockResolvedValue({})

      const result = await OTPService.verify('123456')

      expect(result.valid).toBe(false)
      expect(result.error).toContain('No verification code found')
    })

    it('should clear OTP after successful verification', async () => {
      const testCode = '123456'
      mockStorage.local.get.mockResolvedValue({
        otpData: {
          code: testCode,
          createdAt: Date.now(),
          expiresAt: Date.now() + 5 * 60 * 1000,
          attemptsRemaining: 5
        } as OTPData
      })

      await OTPService.verify(testCode)

      expect(mockStorage.local.remove).toHaveBeenCalledWith('otpData')
    })
  })

  describe('clear', () => {
    it('should remove OTP data from storage', async () => {
      await OTPService.clear()

      expect(mockStorage.local.remove).toHaveBeenCalledWith('otpData')
    })
  })

  describe('checkRateLimit', () => {
    it('should allow request when no rate limit exists', async () => {
      mockStorage.local.get.mockResolvedValue({})

      const result = await OTPService.checkRateLimit()

      expect(result.allowed).toBe(true)
      expect(mockStorage.local.set).toHaveBeenCalledWith(
        expect.objectContaining({
          otpRateLimit: expect.objectContaining({
            attempts: 1,
            resetAt: expect.any(Number)
          })
        })
      )
    })

    it('should allow request when rate limit window has expired', async () => {
      mockStorage.local.get.mockResolvedValue({
        otpRateLimit: {
          attempts: 5,
          resetAt: Date.now() - 1000 // Expired 1 second ago
        } as OTPRateLimit
      })

      const result = await OTPService.checkRateLimit()

      expect(result.allowed).toBe(true)
      expect(mockStorage.local.set).toHaveBeenCalledWith(
        expect.objectContaining({
          otpRateLimit: expect.objectContaining({
            attempts: 1,
            resetAt: expect.any(Number)
          })
        })
      )
    })

    it('should increment attempts when under limit', async () => {
      mockStorage.local.get.mockResolvedValue({
        otpRateLimit: {
          attempts: 3,
          resetAt: Date.now() + 30 * 60 * 1000
        } as OTPRateLimit
      })

      const result = await OTPService.checkRateLimit()

      expect(result.allowed).toBe(true)
      expect(mockStorage.local.set).toHaveBeenCalledWith(
        expect.objectContaining({
          otpRateLimit: expect.objectContaining({
            attempts: 4,
            resetAt: expect.any(Number)
          })
        })
      )
    })

    it('should deny request when rate limit exceeded', async () => {
      const resetAt = Date.now() + 30 * 60 * 1000
      mockStorage.local.get.mockResolvedValue({
        otpRateLimit: {
          attempts: 5,
          resetAt
        } as OTPRateLimit
      })

      const result = await OTPService.checkRateLimit()

      expect(result.allowed).toBe(false)
      expect(result.minutesUntilReset).toBe(30)
      expect(mockStorage.local.set).not.toHaveBeenCalled()
    })

    it('should calculate correct minutes until reset', async () => {
      const resetAt = Date.now() + 45 * 60 * 1000 // 45 minutes from now
      mockStorage.local.get.mockResolvedValue({
        otpRateLimit: {
          attempts: 5,
          resetAt
        } as OTPRateLimit
      })

      const result = await OTPService.checkRateLimit()

      expect(result.allowed).toBe(false)
      expect(result.minutesUntilReset).toBe(45)
    })

    it('should set rate limit window to 1 hour', async () => {
      mockStorage.local.get.mockResolvedValue({})

      await OTPService.checkRateLimit()

      const setCall = mockStorage.local.set.mock.calls[0][0]
      const rateLimit = setCall.otpRateLimit as OTPRateLimit
      const windowDuration = rateLimit.resetAt - Date.now()
      
      // Allow small margin for test execution time
      expect(windowDuration).toBeGreaterThan(59 * 60 * 1000)
      expect(windowDuration).toBeLessThanOrEqual(60 * 60 * 1000)
    })
  })
})
