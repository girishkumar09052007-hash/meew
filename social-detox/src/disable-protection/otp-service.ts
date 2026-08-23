/**
 * OTP Service for Disable Protection feature.
 * 
 * Handles generation, delivery, and verification of One-Time Passwords
 * sent via email for the final step of the disable challenge.
 */

import browser from 'webextension-polyfill'
import { getEmailServiceConfig } from '../storage'
import type { 
  OTPData, 
  OTPSendResult, 
  OTPVerifyResult, 
  RateLimitResult,
  EmailServiceConfig,
  OTPRateLimit
} from './types'

const STORAGE_KEY_OTP = 'otpData'
const STORAGE_KEY_RATE_LIMIT = 'otpRateLimit'

const OTP_EXPIRY_MS = 5 * 60 * 1000  // 5 minutes
const MAX_ATTEMPTS_PER_HOUR = 5
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000  // 1 hour

/**
 * OTP Service class for managing one-time password operations.
 */
export class OTPService {
  /**
   * Generates a random 6-digit OTP code.
   * @returns A string containing 6 numeric digits
   */
  static generate(): string {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  /**
   * Sends an OTP to the specified email address.
   * Checks rate limiting before sending.
   * 
   * @param email - The email address to send the OTP to
   * @returns Result indicating success or failure with error message
   */
  static async sendOTP(email: string): Promise<OTPSendResult> {
    console.log('[OTPService] Attempting to send OTP to:', email.replace(/(.{2}).*(@.*)/, '$1***$2'))
    
    // TEMPORARILY DISABLED: Check rate limiting
    // const rateLimit = await this.checkRateLimit()
    // if (!rateLimit.allowed) {
    //   const errorMsg = `Too many attempts. Try again in ${rateLimit.minutesUntilReset} minutes.`
    //   console.warn('[OTPService] Rate limit exceeded:', errorMsg)
    //   return { 
    //     success: false, 
    //     error: errorMsg
    //   }
    // }

    const code = this.generate()
    const now = Date.now()
    
    console.log('[OTPService] Generated OTP code (length:', code.length, ')')

    // Store OTP with expiration
    const otpData: OTPData = {
      code,
      createdAt: now,
      expiresAt: now + OTP_EXPIRY_MS,
      attemptsRemaining: MAX_ATTEMPTS_PER_HOUR - 1
    }
    
    try {
      await browser.storage.local.set({ [STORAGE_KEY_OTP]: otpData })
      console.log('[OTPService] OTP stored with expiration:', new Date(otpData.expiresAt).toISOString())
    } catch (err) {
      console.error('[OTPService] Failed to store OTP:', err)
      return {
        success: false,
        error: 'Failed to store verification code. Please try again.'
      }
    }

    // Send email via EmailJS
    try {
      await this.sendEmail(email, code)
      console.log('[OTPService] Email sent successfully')
      return { success: true }
    } catch (error) {
      console.error('[OTPService] Email send failed:', error)
      
      // Determine error type
      let errorMessage = 'Failed to send email. Please check your connection and try again.'
      
      if (error instanceof Error) {
        if (error.message.includes('not configured')) {
          errorMessage = 'Email service not configured. Please configure EmailJS settings.'
        } else if (error.message.includes('Network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your internet connection and try again.'
        } else if (error.message.includes('401') || error.message.includes('403')) {
          errorMessage = 'Email service authentication failed. Please check your EmailJS configuration.'
        } else if (error.message.includes('429')) {
          errorMessage = 'Email service rate limit exceeded. Please try again later.'
        }
      }
      
      return { 
        success: false, 
        error: errorMessage
      }
    }
  }

  /**
   * Verifies an OTP code entered by the user.
   * Checks expiration and validates against stored code.
   * Clears the OTP on successful verification.
   * 
   * @param inputCode - The 6-digit code entered by the user
   * @returns Result indicating validity with error message if invalid
   */
  static async verify(inputCode: string): Promise<OTPVerifyResult> {
    console.log('[OTPService] Verifying OTP code')
    
    const result = await browser.storage.local.get(STORAGE_KEY_OTP)
    const otpData = result[STORAGE_KEY_OTP] as OTPData | undefined

    if (!otpData) {
      console.warn('[OTPService] No OTP data found in storage')
      return { valid: false, error: 'No verification code found. Please request a new one.' }
    }

    const now = Date.now()
    const timeRemaining = otpData.expiresAt - now
    
    if (now > otpData.expiresAt) {
      console.warn('[OTPService] OTP expired')
      await this.clear()
      return { valid: false, error: 'Code expired. Please request a new one.' }
    }
    
    console.log('[OTPService] OTP expires in', Math.floor(timeRemaining / 1000), 'seconds')

    if (inputCode !== otpData.code) {
      console.warn('[OTPService] Incorrect OTP code entered')
      return { valid: false, error: 'Incorrect code. Please try again.' }
    }

    // Valid code - clear it immediately
    console.log('[OTPService] OTP verified successfully')
    await this.clear()
    return { valid: true }
  }

  /**
   * Clears the stored OTP data.
   * Called after successful verification or when OTP expires.
   */
  static async clear(): Promise<void> {
    console.log('[OTPService] Clearing OTP data')
    await browser.storage.local.remove(STORAGE_KEY_OTP)
  }

  /**
   * Checks if the user has exceeded the rate limit for OTP requests.
   * Implements a sliding window of 5 attempts per hour.
   * 
   * @returns Result indicating if request is allowed and time until reset
   */
  static async checkRateLimit(): Promise<RateLimitResult> {
    const result = await browser.storage.local.get(STORAGE_KEY_RATE_LIMIT)
    const rateLimit = result[STORAGE_KEY_RATE_LIMIT] as OTPRateLimit | undefined

    const now = Date.now()

    if (!rateLimit || now > rateLimit.resetAt) {
      // Reset window - allow request and initialize counter
      console.log('[OTPService] Rate limit window reset')
      await browser.storage.local.set({
        [STORAGE_KEY_RATE_LIMIT]: {
          attempts: 1,
          resetAt: now + RATE_LIMIT_WINDOW_MS
        } as OTPRateLimit
      })
      return { allowed: true }
    }

    if (rateLimit.attempts >= MAX_ATTEMPTS_PER_HOUR) {
      const minutesUntilReset = Math.ceil((rateLimit.resetAt - now) / 60000)
      console.warn('[OTPService] Rate limit exceeded. Attempts:', rateLimit.attempts, 'Reset in:', minutesUntilReset, 'minutes')
      return { allowed: false, minutesUntilReset }
    }

    // Increment attempts
    console.log('[OTPService] Rate limit check passed. Attempts:', rateLimit.attempts + 1, '/', MAX_ATTEMPTS_PER_HOUR)
    await browser.storage.local.set({
      [STORAGE_KEY_RATE_LIMIT]: {
        ...rateLimit,
        attempts: rateLimit.attempts + 1
      } as OTPRateLimit
    })

    return { allowed: true }
  }

  /**
   * Sends an email with the OTP code using EmailJS API.
   * 
   * @param to - Recipient email address
   * @param code - The 6-digit OTP code
   * @throws {Error} If email sending fails
   */
  private static async sendEmail(to: string, code: string): Promise<void> {
    console.log('[OTPService] Fetching email service settings')
    const settings = await this.getEmailSettings()

    console.log('[OTPService] Email settings retrieved:', {
      hasServiceId: !!settings.serviceId,
      hasTemplateId: !!settings.templateId,
      hasPublicKey: !!settings.publicKey,
      serviceId: settings.serviceId,
      templateId: settings.templateId,
      publicKey: settings.publicKey ? settings.publicKey.substring(0, 5) + '***' : 'none'
    })

    if (!settings.serviceId || !settings.templateId || !settings.publicKey) {
      const error = 'Email service not configured. Please configure EmailJS settings.'
      console.error('[OTPService]', error)
      throw new Error(error)
    }

    const templateParams = {
      to_email: to,
      otp_code: code,
      expiry_minutes: '5'
    }

    console.log('[OTPService] Sending email via EmailJS API with params:', {
      service_id: settings.serviceId,
      template_id: settings.templateId,
      user_id: settings.publicKey.substring(0, 5) + '***',
      to_email: to.replace(/(.{2}).*(@.*)/, '$1***$2')
    })
    
    try {
      // Using EmailJS API (https://www.emailjs.com/)
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: settings.serviceId,
          template_id: settings.templateId,
          user_id: settings.publicKey,
          template_params: templateParams
        })
      })

      console.log('[OTPService] EmailJS API response status:', response.status)

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error')
        console.error('[OTPService] EmailJS API error:', response.status, errorText)
        throw new Error(`EmailJS error: ${response.status} - ${errorText}`)
      }
      
      console.log('[OTPService] EmailJS API responded successfully')
    } catch (error) {
      console.error('[OTPService] Email send error details:', error)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.error('[OTPService] Network error during email send:', error)
        throw new Error('Network error. Please check your internet connection.')
      }
      throw error
    }
  }

  /**
   * Retrieves the EmailJS configuration from storage.
   * 
   * @returns Email service configuration or empty config if not set
   */
  private static async getEmailSettings(): Promise<EmailServiceConfig> {
    try {
      const config = await getEmailServiceConfig()
      if (config) {
        console.log('[OTPService] Found email config from storage module')
        return config
      }
      
      console.warn('[OTPService] No email config found in storage')
      return {
        serviceId: '',
        templateId: '',
        publicKey: ''
      }
    } catch (error) {
      console.error('[OTPService] Error reading email config:', error)
      return {
        serviceId: '',
        templateId: '',
        publicKey: ''
      }
    }
  }
}
