/**
 * Type definitions for the Disable Protection feature.
 * 
 * This module defines interfaces for the multi-step challenge system
 * that prevents impulsive disabling of the Social Detox extension.
 */

/**
 * Represents the active challenge session state.
 * Persisted to allow resumption if the modal is accidentally closed.
 */
export interface ChallengeSession {
  /** Unix timestamp when the challenge was started */
  startedAt: number
  /** Current step in the challenge (1-4) */
  currentStep: 1 | 2 | 3 | 4
  /** Array of completed step numbers */
  completedSteps: number[]
  /** User's reason text from Step 2 (saved for resumption) */
  reasonText?: string
  /** Unix timestamp when the session expires (startedAt + 10 minutes) */
  expiresAt: number
}

/**
 * Represents a One-Time Password with expiration and rate limiting.
 * Stored temporarily during the OTP verification step.
 */
export interface OTPData {
  /** The 6-digit verification code */
  code: string
  /** Unix timestamp when the OTP was created */
  createdAt: number
  /** Unix timestamp when the OTP expires (createdAt + 5 minutes) */
  expiresAt: number
  /** Number of verification attempts remaining (for rate limiting) */
  attemptsRemaining: number
}

/**
 * Internal state for the Challenge Modal UI.
 * Not persisted - only used during active modal session.
 */
export interface ChallengeModalState {
  /** Whether the modal is currently visible */
  isOpen: boolean
  /** Current step being displayed (1-4) */
  currentStep: 1 | 2 | 3 | 4
  /** Data collected from each step */
  stepData: {
    /** Whether the breathing exercise (Step 1) is complete */
    breathingComplete: boolean
    /** User's reason text from Step 2 */
    reasonText: string
    /** User's answer to the math problem (Step 3) */
    mathAnswer: number | null
    /** OTP code entered by user (Step 4) */
    otpEntered: string
  }
}

/**
 * Rate limiting data for OTP generation.
 * Prevents abuse by limiting requests per hour.
 */
export interface OTPRateLimit {
  /** Number of OTP requests made in current window */
  attempts: number
  /** Unix timestamp when the rate limit window resets */
  resetAt: number
}

/**
 * Configuration for the email service (EmailJS).
 * Stored in extension settings.
 */
export interface EmailServiceConfig {
  /** EmailJS service ID */
  serviceId: string
  /** EmailJS template ID */
  templateId: string
  /** EmailJS public key */
  publicKey: string
}

/**
 * Result of an OTP send operation.
 */
export interface OTPSendResult {
  /** Whether the OTP was sent successfully */
  success: boolean
  /** Error message if sending failed */
  error?: string
}

/**
 * Result of an OTP verification operation.
 */
export interface OTPVerifyResult {
  /** Whether the OTP is valid */
  valid: boolean
  /** Error message if verification failed */
  error?: string
}

/**
 * Result of a rate limit check.
 */
export interface RateLimitResult {
  /** Whether the action is allowed */
  allowed: boolean
  /** Minutes until the rate limit resets (if not allowed) */
  minutesUntilReset?: number
}
