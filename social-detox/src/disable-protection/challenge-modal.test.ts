/**
 * Unit tests for Challenge Modal orchestrator
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ChallengeModal } from './challenge-modal'
import * as ChallengeSession from './challenge-session'
import { OTPService } from './otp-service'

// Mock browser API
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

// Mock modules
vi.mock('./challenge-session')
vi.mock('./otp-service')

describe('ChallengeModal', () => {
  let modal: ChallengeModal
  
  beforeEach(() => {
    // Clear DOM
    document.body.innerHTML = ''
    
    // Reset mocks
    vi.clearAllMocks()
    
    // Mock session load to return null (no existing session)
    vi.mocked(ChallengeSession.load).mockResolvedValue(null)
    
    // Create modal instance
    modal = new ChallengeModal()
  })
  
  afterEach(() => {
    // Cleanup
    document.body.innerHTML = ''
  })
  
  describe('open()', () => {
    it('should create modal overlay in DOM', async () => {
      // Mock Gmail registration
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const overlay = document.getElementById('challenge-modal')
      expect(overlay).toBeTruthy()
      expect(overlay?.className).toBe('modal-overlay')
    })
    
    it('should display progress indicator showing "Step 1 of 4"', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const progressIndicator = document.querySelector('.progress-indicator')
      expect(progressIndicator?.textContent).toBe('Step 1 of 4')
    })
    
    it('should display cat character with step 1 message', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const catMessage = document.querySelector('.cat-message')
      expect(catMessage?.textContent).toBe("Let's take a deep breath together. You've got this! 🐱")
    })
    
    it('should display breathing step as first step', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const breathingStep = document.querySelector('.breathing-step')
      expect(breathingStep).toBeTruthy()
    })
    
    it('should alert if Gmail is not registered', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({})
      
      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
      
      await modal.open()
      
      expect(alertSpy).toHaveBeenCalledWith(
        'Please register your Gmail address in Settings before disabling the extension.'
      )
      
      alertSpy.mockRestore()
    })
    
    it('should resume from saved session if available', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      // Mock existing session at step 2
      vi.mocked(ChallengeSession.load).mockResolvedValue({
        startedAt: Date.now(),
        currentStep: 2,
        completedSteps: [1],
        reasonText: 'Test reason',
        expiresAt: Date.now() + 600000
      })
      
      await modal.open()
      
      const progressIndicator = document.querySelector('.progress-indicator')
      expect(progressIndicator?.textContent).toBe('Step 2 of 4')
    })
  })
  
  describe('close()', () => {
    it('should remove modal from DOM', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      expect(document.getElementById('challenge-modal')).toBeTruthy()
      
      modal.close()
      expect(document.getElementById('challenge-modal')).toBeFalsy()
    })
    
    it('should not clear session state', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      modal.close()
      
      expect(ChallengeSession.clear).not.toHaveBeenCalled()
    })
  })
  
  describe('cancel()', () => {
    it('should clear session state', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      await modal.cancel()
      
      expect(ChallengeSession.clear).toHaveBeenCalled()
    })
    
    it('should clear OTP data', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      await modal.cancel()
      
      expect(OTPService.clear).toHaveBeenCalled()
    })
    
    it('should call onCancel callback', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      const onCancelSpy = vi.fn()
      modal.onCancel = onCancelSpy
      
      await modal.open()
      await modal.cancel()
      
      expect(onCancelSpy).toHaveBeenCalled()
    })
  })
  
  describe('Modal UI', () => {
    it('should have cancel button', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const cancelBtn = document.querySelector('.cancel-btn')
      expect(cancelBtn).toBeTruthy()
      expect(cancelBtn?.textContent).toBe('Cancel')
    })
    
    it('should have next button (initially disabled)', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
      expect(nextBtn).toBeTruthy()
      expect(nextBtn?.textContent).toBe('Next')
      expect(nextBtn?.disabled).toBe(true)
    })
    
    it('should have modal backdrop', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const overlay = document.querySelector('.modal-overlay')
      expect(overlay).toBeTruthy()
    })
  })
  
  describe('Keyboard navigation', () => {
    it('should close modal on ESC key', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      const onCancelSpy = vi.fn()
      modal.onCancel = onCancelSpy
      
      await modal.open()
      
      const overlay = document.getElementById('challenge-modal')
      const escEvent = new KeyboardEvent('keydown', { 
        key: 'Escape',
        bubbles: true,
        cancelable: true
      })
      overlay?.dispatchEvent(escEvent)
      
      // Wait for async cancel to complete
      await new Promise(resolve => setTimeout(resolve, 0))
      
      expect(onCancelSpy).toHaveBeenCalled()
    })
  })
  
  describe('completeChallenge()', () => {
    it('should clear session and OTP', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      await modal.completeChallenge()
      
      expect(ChallengeSession.clear).toHaveBeenCalled()
      expect(OTPService.clear).toHaveBeenCalled()
    })
    
    it('should call onComplete callback', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      const onCompleteSpy = vi.fn()
      modal.onComplete = onCompleteSpy
      
      await modal.open()
      await modal.completeChallenge()
      
      expect(onCompleteSpy).toHaveBeenCalled()
    })
  })
  
  describe('Accessibility', () => {
    it('should have role="dialog" on modal', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const overlay = document.getElementById('challenge-modal')
      expect(overlay?.getAttribute('role')).toBe('dialog')
    })
    
    it('should have aria-modal="true"', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const overlay = document.getElementById('challenge-modal')
      expect(overlay?.getAttribute('aria-modal')).toBe('true')
    })
    
    it('should have aria-live on progress indicator', async () => {
      const mockBrowser = await import('webextension-polyfill')
      vi.mocked(mockBrowser.default.storage.local.get).mockResolvedValue({
        registeredGmail: 'test@gmail.com'
      })
      
      await modal.open()
      
      const progressIndicator = document.querySelector('.progress-indicator')
      expect(progressIndicator?.getAttribute('aria-live')).toBe('polite')
    })
  })
})
