/**
 * Challenge Session Manager
 * 
 * Manages persistence of challenge progress to allow users to resume
 * if they accidentally close the modal. Sessions expire after 10 minutes.
 */

import browser from 'webextension-polyfill'
import type { ChallengeSession } from './types'

const STORAGE_KEY = 'challengeSession'
const SESSION_TIMEOUT_MS = 10 * 60 * 1000 // 10 minutes

/**
 * Saves challenge session state to browser storage.
 * Merges with existing session data if present.
 * 
 * @param session - Partial session data to save
 */
export async function save(session: Partial<ChallengeSession>): Promise<void> {
  try {
    const existing = await load()
    const now = Date.now()
    
    const updated: ChallengeSession = {
      startedAt: existing?.startedAt ?? now,
      currentStep: session.currentStep ?? existing?.currentStep ?? 1,
      completedSteps: session.completedSteps ?? existing?.completedSteps ?? [],
      reasonText: session.reasonText ?? existing?.reasonText,
      expiresAt: existing?.expiresAt ?? now + SESSION_TIMEOUT_MS
    }
    
    console.log('[ChallengeSession] Saving session:', {
      currentStep: updated.currentStep,
      completedSteps: updated.completedSteps,
      expiresAt: new Date(updated.expiresAt).toISOString()
    })
    
    await browser.storage.local.set({ [STORAGE_KEY]: updated })
  } catch (err) {
    console.error('[ChallengeSession] Failed to save session:', err)
    throw err
  }
}

/**
 * Loads challenge session from browser storage.
 * Returns null if no session exists or if the session has expired.
 * Automatically cleans up expired sessions.
 * 
 * @returns The active session or null
 */
export async function load(): Promise<ChallengeSession | null> {
  try {
    const result = await browser.storage.local.get(STORAGE_KEY)
    const session = result[STORAGE_KEY] as ChallengeSession | undefined
    
    if (!session) {
      console.log('[ChallengeSession] No session found in storage')
      return null
    }
    
    // Validate session structure
    if (!isValidSession(session)) {
      console.warn('[ChallengeSession] Invalid session structure, clearing')
      await clear()
      return null
    }
    
    // Check expiration
    const now = Date.now()
    const timeRemaining = session.expiresAt - now
    
    if (now > session.expiresAt) {
      console.log('[ChallengeSession] Session expired, clearing')
      await clear()
      return null
    }
    
    console.log('[ChallengeSession] Loaded session:', {
      currentStep: session.currentStep,
      completedSteps: session.completedSteps,
      timeRemaining: Math.floor(timeRemaining / 1000) + 's'
    })
    
    return session
  } catch (err) {
    console.error('[ChallengeSession] Failed to load session:', err)
    // Return null on error to allow graceful degradation
    return null
  }
}

/**
 * Clears the challenge session from storage.
 * Called when the challenge is completed, cancelled, or expired.
 */
export async function clear(): Promise<void> {
  try {
    console.log('[ChallengeSession] Clearing session')
    await browser.storage.local.remove(STORAGE_KEY)
  } catch (err) {
    console.error('[ChallengeSession] Failed to clear session:', err)
    throw err
  }
}

/**
 * Validates that a session object has the required structure.
 * Handles corrupted or malformed session data gracefully.
 * 
 * @param session - The session object to validate
 * @returns true if the session is valid
 */
function isValidSession(session: any): session is ChallengeSession {
  if (!session || typeof session !== 'object') {
    return false
  }
  
  // Check required fields
  if (typeof session.startedAt !== 'number' || session.startedAt <= 0) {
    return false
  }
  
  if (typeof session.expiresAt !== 'number' || session.expiresAt <= 0) {
    return false
  }
  
  if (![1, 2, 3, 4].includes(session.currentStep)) {
    return false
  }
  
  if (!Array.isArray(session.completedSteps)) {
    return false
  }
  
  // Validate completedSteps contains only valid step numbers
  if (!session.completedSteps.every((step: any) => [1, 2, 3, 4].includes(step))) {
    return false
  }
  
  // reasonText is optional, but if present must be a string
  if (session.reasonText !== undefined && typeof session.reasonText !== 'string') {
    return false
  }
  
  return true
}

/**
 * Checks if there is an active (non-expired) session.
 * Convenience method that doesn't return the session data.
 * 
 * @returns true if an active session exists
 */
export async function hasActiveSession(): Promise<boolean> {
  const session = await load()
  return session !== null
}

/**
 * Updates only the current step in the session.
 * Convenience method for step progression.
 * 
 * @param step - The new current step (1-4)
 */
export async function updateCurrentStep(step: 1 | 2 | 3 | 4): Promise<void> {
  console.log('[ChallengeSession] Updating current step to:', step)
  await save({ currentStep: step })
}

/**
 * Marks a step as completed by adding it to the completedSteps array.
 * Prevents duplicate entries.
 * 
 * @param step - The step number to mark as completed (1-4)
 */
export async function markStepCompleted(step: 1 | 2 | 3 | 4): Promise<void> {
  const existing = await load()
  const completedSteps = existing?.completedSteps ?? []
  
  if (!completedSteps.includes(step)) {
    console.log('[ChallengeSession] Marking step', step, 'as completed')
    completedSteps.push(step)
    await save({ completedSteps })
  } else {
    console.log('[ChallengeSession] Step', step, 'already marked as completed')
  }
}
