/**
 * Unit tests for Challenge Session Manager
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import * as ChallengeSession from './challenge-session'
import type { ChallengeSession as ChallengeSessionType } from './types'

// Mock webextension-polyfill
const mockStorage = new Map<string, any>()

vi.mock('webextension-polyfill', () => ({
  default: {
    storage: {
      local: {
        get: vi.fn((key: string) => {
          const value = mockStorage.get(key)
          return Promise.resolve(value ? { [key]: value } : {})
        }),
        set: vi.fn((data: Record<string, any>) => {
          Object.entries(data).forEach(([key, value]) => {
            mockStorage.set(key, value)
          })
          return Promise.resolve()
        }),
        remove: vi.fn((key: string) => {
          mockStorage.delete(key)
          return Promise.resolve()
        })
      }
    }
  }
}))

describe('Challenge Session Manager', () => {
  beforeEach(() => {
    // Clear mock storage before each test
    mockStorage.clear()
    vi.clearAllMocks()
  })

  describe('save', () => {
    it('should save a new session with default values', async () => {
      const now = Date.now()
      await ChallengeSession.save({ currentStep: 1 })

      const saved = mockStorage.get('challengeSession') as ChallengeSessionType
      expect(saved).toBeDefined()
      expect(saved.currentStep).toBe(1)
      expect(saved.completedSteps).toEqual([])
      expect(saved.startedAt).toBeGreaterThanOrEqual(now)
      expect(saved.expiresAt).toBeGreaterThanOrEqual(now + 10 * 60 * 1000)
    })

    it('should merge with existing session data', async () => {
      // Save initial session
      await ChallengeSession.save({
        currentStep: 1,
        completedSteps: [1]
      })

      const initial = mockStorage.get('challengeSession') as ChallengeSessionType
      const initialStartedAt = initial.startedAt

      // Update session
      await ChallengeSession.save({
        currentStep: 2,
        completedSteps: [1, 2]
      })

      const updated = mockStorage.get('challengeSession') as ChallengeSessionType
      expect(updated.currentStep).toBe(2)
      expect(updated.completedSteps).toEqual([1, 2])
      expect(updated.startedAt).toBe(initialStartedAt) // Should preserve original startedAt
    })

    it('should preserve reasonText when provided', async () => {
      await ChallengeSession.save({
        currentStep: 2,
        reasonText: 'I need to check something important'
      })

      const saved = mockStorage.get('challengeSession') as ChallengeSessionType
      expect(saved.reasonText).toBe('I need to check something important')
    })
  })

  describe('load', () => {
    it('should return null when no session exists', async () => {
      const session = await ChallengeSession.load()
      expect(session).toBeNull()
    })

    it('should load a valid non-expired session', async () => {
      const now = Date.now()
      const validSession: ChallengeSessionType = {
        startedAt: now,
        currentStep: 2,
        completedSteps: [1],
        reasonText: 'Test reason',
        expiresAt: now + 10 * 60 * 1000
      }

      mockStorage.set('challengeSession', validSession)

      const loaded = await ChallengeSession.load()
      expect(loaded).toEqual(validSession)
    })

    it('should return null and clear expired session', async () => {
      const now = Date.now()
      const expiredSession: ChallengeSessionType = {
        startedAt: now - 15 * 60 * 1000, // 15 minutes ago
        currentStep: 2,
        completedSteps: [1],
        expiresAt: now - 5 * 60 * 1000 // Expired 5 minutes ago
      }

      mockStorage.set('challengeSession', expiredSession)

      const loaded = await ChallengeSession.load()
      expect(loaded).toBeNull()
      expect(mockStorage.has('challengeSession')).toBe(false)
    })

    it('should handle corrupted session data gracefully', async () => {
      // Invalid session: missing required fields
      mockStorage.set('challengeSession', {
        currentStep: 2
        // Missing startedAt, expiresAt, completedSteps
      })

      const loaded = await ChallengeSession.load()
      expect(loaded).toBeNull()
      expect(mockStorage.has('challengeSession')).toBe(false)
    })

    it('should reject session with invalid currentStep', async () => {
      const now = Date.now()
      mockStorage.set('challengeSession', {
        startedAt: now,
        currentStep: 5, // Invalid step
        completedSteps: [],
        expiresAt: now + 10 * 60 * 1000
      })

      const loaded = await ChallengeSession.load()
      expect(loaded).toBeNull()
    })

    it('should reject session with invalid completedSteps', async () => {
      const now = Date.now()
      mockStorage.set('challengeSession', {
        startedAt: now,
        currentStep: 2,
        completedSteps: [1, 5, 'invalid'], // Invalid step numbers
        expiresAt: now + 10 * 60 * 1000
      })

      const loaded = await ChallengeSession.load()
      expect(loaded).toBeNull()
    })

    it('should reject session with invalid reasonText type', async () => {
      const now = Date.now()
      mockStorage.set('challengeSession', {
        startedAt: now,
        currentStep: 2,
        completedSteps: [1],
        reasonText: 123, // Should be string
        expiresAt: now + 10 * 60 * 1000
      })

      const loaded = await ChallengeSession.load()
      expect(loaded).toBeNull()
    })

    it('should accept session with undefined reasonText', async () => {
      const now = Date.now()
      const validSession: ChallengeSessionType = {
        startedAt: now,
        currentStep: 1,
        completedSteps: [],
        expiresAt: now + 10 * 60 * 1000
      }

      mockStorage.set('challengeSession', validSession)

      const loaded = await ChallengeSession.load()
      expect(loaded).toEqual(validSession)
    })
  })

  describe('clear', () => {
    it('should remove session from storage', async () => {
      const now = Date.now()
      const session: ChallengeSessionType = {
        startedAt: now,
        currentStep: 2,
        completedSteps: [1],
        expiresAt: now + 10 * 60 * 1000
      }

      mockStorage.set('challengeSession', session)
      expect(mockStorage.has('challengeSession')).toBe(true)

      await ChallengeSession.clear()
      expect(mockStorage.has('challengeSession')).toBe(false)
    })

    it('should not throw when clearing non-existent session', async () => {
      await expect(ChallengeSession.clear()).resolves.not.toThrow()
    })
  })

  describe('hasActiveSession', () => {
    it('should return false when no session exists', async () => {
      const hasSession = await ChallengeSession.hasActiveSession()
      expect(hasSession).toBe(false)
    })

    it('should return true when valid session exists', async () => {
      const now = Date.now()
      const session: ChallengeSessionType = {
        startedAt: now,
        currentStep: 2,
        completedSteps: [1],
        expiresAt: now + 10 * 60 * 1000
      }

      mockStorage.set('challengeSession', session)

      const hasSession = await ChallengeSession.hasActiveSession()
      expect(hasSession).toBe(true)
    })

    it('should return false when session is expired', async () => {
      const now = Date.now()
      const expiredSession: ChallengeSessionType = {
        startedAt: now - 15 * 60 * 1000,
        currentStep: 2,
        completedSteps: [1],
        expiresAt: now - 5 * 60 * 1000
      }

      mockStorage.set('challengeSession', expiredSession)

      const hasSession = await ChallengeSession.hasActiveSession()
      expect(hasSession).toBe(false)
    })
  })

  describe('updateCurrentStep', () => {
    it('should update only the current step', async () => {
      // Create initial session
      await ChallengeSession.save({
        currentStep: 1,
        completedSteps: [1],
        reasonText: 'Test reason'
      })

      // Update step
      await ChallengeSession.updateCurrentStep(2)

      const session = await ChallengeSession.load()
      expect(session?.currentStep).toBe(2)
      expect(session?.completedSteps).toEqual([1])
      expect(session?.reasonText).toBe('Test reason')
    })
  })

  describe('markStepCompleted', () => {
    it('should add step to completedSteps array', async () => {
      await ChallengeSession.save({
        currentStep: 1,
        completedSteps: []
      })

      await ChallengeSession.markStepCompleted(1)

      const session = await ChallengeSession.load()
      expect(session?.completedSteps).toEqual([1])
    })

    it('should not add duplicate steps', async () => {
      await ChallengeSession.save({
        currentStep: 2,
        completedSteps: [1]
      })

      await ChallengeSession.markStepCompleted(1)

      const session = await ChallengeSession.load()
      expect(session?.completedSteps).toEqual([1])
    })

    it('should work when no session exists', async () => {
      await ChallengeSession.markStepCompleted(1)

      const session = await ChallengeSession.load()
      expect(session?.completedSteps).toEqual([1])
    })

    it('should add multiple steps in order', async () => {
      await ChallengeSession.save({
        currentStep: 1,
        completedSteps: []
      })

      await ChallengeSession.markStepCompleted(1)
      await ChallengeSession.markStepCompleted(2)
      await ChallengeSession.markStepCompleted(3)

      const session = await ChallengeSession.load()
      expect(session?.completedSteps).toEqual([1, 2, 3])
    })
  })

  describe('session expiration timing', () => {
    it('should set expiration to 10 minutes from creation', async () => {
      const before = Date.now()
      await ChallengeSession.save({ currentStep: 1 })
      const after = Date.now()

      const session = await ChallengeSession.load()
      expect(session).not.toBeNull()

      const expectedMin = before + 10 * 60 * 1000
      const expectedMax = after + 10 * 60 * 1000

      expect(session!.expiresAt).toBeGreaterThanOrEqual(expectedMin)
      expect(session!.expiresAt).toBeLessThanOrEqual(expectedMax)
    })

    it('should expire exactly at the expiration time', async () => {
      const now = Date.now()
      const session: ChallengeSessionType = {
        startedAt: now - 10 * 60 * 1000,
        currentStep: 2,
        completedSteps: [1],
        expiresAt: now - 1 // Expired 1ms ago
      }

      mockStorage.set('challengeSession', session)

      // Should be expired (now > expiresAt)
      const loaded = await ChallengeSession.load()
      expect(loaded).toBeNull()
    })
  })

  describe('edge cases', () => {
    it('should handle all valid step numbers (1-4)', async () => {
      for (const step of [1, 2, 3, 4] as const) {
        await ChallengeSession.clear()
        await ChallengeSession.save({ currentStep: step })
        const session = await ChallengeSession.load()
        expect(session?.currentStep).toBe(step)
      }
    })

    it('should handle empty completedSteps array', async () => {
      await ChallengeSession.save({
        currentStep: 1,
        completedSteps: []
      })

      const session = await ChallengeSession.load()
      expect(session?.completedSteps).toEqual([])
    })

    it('should handle all steps completed', async () => {
      await ChallengeSession.save({
        currentStep: 4,
        completedSteps: [1, 2, 3, 4]
      })

      const session = await ChallengeSession.load()
      expect(session?.completedSteps).toEqual([1, 2, 3, 4])
    })

    it('should handle very long reasonText', async () => {
      const longReason = 'a'.repeat(10000)
      await ChallengeSession.save({
        currentStep: 2,
        reasonText: longReason
      })

      const session = await ChallengeSession.load()
      expect(session?.reasonText).toBe(longReason)
    })

    it('should handle empty reasonText', async () => {
      await ChallengeSession.save({
        currentStep: 2,
        reasonText: ''
      })

      const session = await ChallengeSession.load()
      expect(session?.reasonText).toBe('')
    })
  })
})
