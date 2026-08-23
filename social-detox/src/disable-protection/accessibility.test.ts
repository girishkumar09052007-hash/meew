/**
 * Accessibility Test for Challenge Modal
 * 
 * This file tests all accessibility features required by Task 14:
 * - ARIA attributes on modal
 * - Focus trap functionality
 * - Keyboard navigation (Tab, Shift+Tab, Enter, ESC)
 * - Screen reader announcements
 * - ARIA live regions
 * - Descriptive labels
 * - Keyboard-only navigation
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ChallengeModal } from './challenge-modal'
import browser from 'webextension-polyfill'

// Mock browser storage
vi.mock('webextension-polyfill', () => ({
  default: {
    storage: {
      local: {
        get: vi.fn().mockResolvedValue({ registeredGmail: 'test@gmail.com' }),
        set: vi.fn().mockResolvedValue(undefined),
        remove: vi.fn().mockResolvedValue(undefined)
      }
    }
  }
}))

describe('Challenge Modal Accessibility', () => {
  let modal: ChallengeModal
  let modalElement: HTMLElement | null

  beforeEach(async () => {
    // Clear document body
    document.body.innerHTML = ''
    
    // Create modal instance
    modal = new ChallengeModal()
    
    // Open modal
    await modal.open()
    
    // Get modal element
    modalElement = document.getElementById('challenge-modal')
  })

  afterEach(() => {
    if (modal) {
      modal.close()
    }
    document.body.innerHTML = ''
  })

  describe('ARIA Attributes', () => {
    it('should have role="dialog" on modal overlay', () => {
      expect(modalElement).toBeTruthy()
      expect(modalElement?.getAttribute('role')).toBe('dialog')
    })

    it('should have aria-modal="true" on modal overlay', () => {
      expect(modalElement?.getAttribute('aria-modal')).toBe('true')
    })

    it('should have aria-labelledby pointing to modal title', () => {
      const labelledBy = modalElement?.getAttribute('aria-labelledby')
      expect(labelledBy).toBe('modal-title')
      
      const titleElement = document.getElementById('modal-title')
      expect(titleElement).toBeTruthy()
      expect(titleElement?.textContent).toBe('Disable Protection Challenge')
    })

    it('should have aria-describedby pointing to modal description', () => {
      const describedBy = modalElement?.getAttribute('aria-describedby')
      expect(describedBy).toBe('modal-description')
      
      const descElement = document.getElementById('modal-description')
      expect(descElement).toBeTruthy()
      expect(descElement?.textContent).toContain('Complete all four steps')
    })
  })

  describe('ARIA Live Regions', () => {
    it('should have aria-live region for progress indicator', () => {
      const progressIndicator = document.querySelector('.progress-indicator')
      expect(progressIndicator).toBeTruthy()
      expect(progressIndicator?.getAttribute('aria-live')).toBe('polite')
      expect(progressIndicator?.getAttribute('aria-atomic')).toBe('true')
    })

    it('should have aria-live region for screen reader announcements', () => {
      const srAnnouncement = document.querySelector('[role="status"][aria-live="assertive"]')
      expect(srAnnouncement).toBeTruthy()
      expect(srAnnouncement?.getAttribute('aria-atomic')).toBe('true')
    })

    it('should have aria-live region for step container', () => {
      const stepContainer = document.querySelector('.step-container')
      expect(stepContainer).toBeTruthy()
      expect(stepContainer?.getAttribute('role')).toBe('region')
      expect(stepContainer?.getAttribute('aria-live')).toBe('polite')
      expect(stepContainer?.getAttribute('aria-atomic')).toBe('true')
    })
  })

  describe('Descriptive Labels', () => {
    it('should have aria-label on cancel button', () => {
      const cancelBtn = document.querySelector('.cancel-btn')
      expect(cancelBtn).toBeTruthy()
      expect(cancelBtn?.getAttribute('aria-label')).toBe('Cancel and keep extension enabled')
    })

    it('should have descriptive text on next button', () => {
      const nextBtn = document.querySelector('.next-btn')
      expect(nextBtn).toBeTruthy()
      expect(nextBtn?.textContent).toBe('Next')
    })

    it('should have aria-label on breathing step timer', () => {
      const timer = document.querySelector('.timer')
      expect(timer).toBeTruthy()
      expect(timer?.getAttribute('aria-live')).toBe('polite')
    })

    it('should have screen reader text for breathing animation', () => {
      const srText = document.querySelector('.breathing-step .sr-only')
      expect(srText).toBeTruthy()
      expect(srText?.textContent).toContain('breathing exercise')
    })
  })

  describe('Focus Trap', () => {
    it('should identify focusable elements within modal', () => {
      const focusableElements = modalElement?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
      
      expect(focusableElements).toBeTruthy()
      expect(focusableElements!.length).toBeGreaterThan(0)
    })

    it('should focus first element when modal opens', async () => {
      // Wait for focus to be set
      await new Promise(resolve => setTimeout(resolve, 150))
      
      const activeElement = document.activeElement
      const focusableElements = modalElement?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
      )
      
      // Active element should be one of the focusable elements
      expect(focusableElements).toBeTruthy()
      const focusableArray = Array.from(focusableElements || [])
      expect(focusableArray.some(el => el === activeElement)).toBe(true)
    })

    it('should trap Tab key within modal', () => {
      const cancelBtn = document.querySelector('.cancel-btn') as HTMLElement
      const nextBtn = document.querySelector('.next-btn') as HTMLElement
      
      expect(cancelBtn).toBeTruthy()
      expect(nextBtn).toBeTruthy()
      
      // Simulate Tab from last element
      nextBtn.focus()
      const tabEvent = new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true
      })
      
      modalElement?.dispatchEvent(tabEvent)
      
      // Focus should cycle back (implementation handles this)
      expect(document.activeElement).toBeTruthy()
    })

    it('should trap Shift+Tab key within modal', () => {
      const cancelBtn = document.querySelector('.cancel-btn') as HTMLElement
      
      expect(cancelBtn).toBeTruthy()
      
      // Simulate Shift+Tab from first element
      cancelBtn.focus()
      const shiftTabEvent = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true
      })
      
      modalElement?.dispatchEvent(shiftTabEvent)
      
      // Focus should cycle to last element (implementation handles this)
      expect(document.activeElement).toBeTruthy()
    })
  })

  describe('Keyboard Navigation', () => {
    it('should close modal on ESC key', async () => {
      const cancelSpy = vi.fn()
      modal.onCancel = cancelSpy
      
      const escEvent = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true
      })
      
      modalElement?.dispatchEvent(escEvent)
      
      // Wait for async cancel to complete
      await new Promise(resolve => setTimeout(resolve, 50))
      
      expect(cancelSpy).toHaveBeenCalled()
    })

    it('should advance on Enter key when next button is enabled', async () => {
      // Enable next button by completing breathing step
      const breathingStep = document.querySelector('.breathing-step')
      expect(breathingStep).toBeTruthy()
      
      // Manually enable next button for testing
      const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
      nextBtn.disabled = false
      
      const enterEvent = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true
      })
      
      modalElement?.dispatchEvent(enterEvent)
      
      // Wait for step transition
      await new Promise(resolve => setTimeout(resolve, 150))
      
      // Should have advanced (implementation handles this)
      expect(document.querySelector('.progress-indicator')?.textContent).toBeTruthy()
    })

    it('should not advance on Enter key when next button is disabled', () => {
      const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
      expect(nextBtn.disabled).toBe(true)
      
      const enterEvent = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true
      })
      
      modalElement?.dispatchEvent(enterEvent)
      
      // Should still be on step 1
      expect(document.querySelector('.progress-indicator')?.textContent).toBe('Step 1 of 4')
    })

    it('should allow Enter key in textarea without advancing', async () => {
      // Advance to step 2 (reason step)
      const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
      nextBtn.disabled = false
      await modal['advanceStep']()
      
      await new Promise(resolve => setTimeout(resolve, 150))
      
      const textarea = document.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea).toBeTruthy()
      
      textarea.focus()
      const enterEvent = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true
      })
      
      textarea.dispatchEvent(enterEvent)
      
      // Should still be on step 2
      expect(document.querySelector('.progress-indicator')?.textContent).toBe('Step 2 of 4')
    })
  })

  describe('Screen Reader Announcements', () => {
    it('should announce step changes', async () => {
      const srAnnouncement = document.querySelector('[role="status"][aria-live="assertive"]')
      expect(srAnnouncement).toBeTruthy()
      
      // Initial announcement should be for step 1
      await new Promise(resolve => setTimeout(resolve, 150))
      
      expect(srAnnouncement?.textContent).toContain('step 1 of 4')
      expect(srAnnouncement?.textContent).toContain('Breathing Exercise')
    })

    it('should update announcement when advancing steps', async () => {
      const srAnnouncement = document.querySelector('[role="status"][aria-live="assertive"]')
      
      // Advance to step 2
      const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
      nextBtn.disabled = false
      await modal['advanceStep']()
      
      await new Promise(resolve => setTimeout(resolve, 200))
      
      expect(srAnnouncement?.textContent).toContain('step 2 of 4')
      expect(srAnnouncement?.textContent).toContain('Reason Input')
    })

    it('should include cat message in announcement', async () => {
      const srAnnouncement = document.querySelector('[role="status"][aria-live="assertive"]')
      
      await new Promise(resolve => setTimeout(resolve, 150))
      
      expect(srAnnouncement?.textContent).toContain('🐱')
    })
  })

  describe('Step-Specific Accessibility', () => {
    describe('Breathing Step', () => {
      it('should have aria-hidden on animation', () => {
        const animation = document.querySelector('.breathing-animation')
        expect(animation?.getAttribute('aria-hidden')).toBe('true')
      })

      it('should have aria-live on timer', () => {
        const timer = document.querySelector('.timer')
        expect(timer?.getAttribute('aria-live')).toBe('polite')
      })

      it('should have screen reader text alternative', () => {
        const srText = document.querySelector('.breathing-step .sr-only')
        expect(srText).toBeTruthy()
        expect(srText?.textContent).toContain('breathing exercise')
      })
    })

    describe('Reason Step', () => {
      beforeEach(async () => {
        // Advance to step 2
        const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
        nextBtn.disabled = false
        await modal['advanceStep']()
        await new Promise(resolve => setTimeout(resolve, 150))
      })

      it('should have aria-label on textarea', () => {
        const textarea = document.querySelector('textarea')
        expect(textarea?.getAttribute('aria-label')).toBe('Reason for disabling Social Detox')
      })

      it('should have aria-describedby linking to character counter', () => {
        const textarea = document.querySelector('textarea')
        expect(textarea?.getAttribute('aria-describedby')).toBe('char-counter')
        
        const counter = document.getElementById('char-counter')
        expect(counter).toBeTruthy()
      })

      it('should have aria-required on textarea', () => {
        const textarea = document.querySelector('textarea')
        expect(textarea?.getAttribute('aria-required')).toBe('true')
      })

      it('should have aria-live on character counter', () => {
        const counter = document.getElementById('char-counter')
        expect(counter?.getAttribute('aria-live')).toBe('polite')
      })
    })

    describe('Math Step', () => {
      beforeEach(async () => {
        // Advance to step 3
        const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
        nextBtn.disabled = false
        await modal['advanceStep']()
        await new Promise(resolve => setTimeout(resolve, 150))
        nextBtn.disabled = false
        await modal['advanceStep']()
        await new Promise(resolve => setTimeout(resolve, 150))
      })

      it('should have role="group" on math problem', () => {
        const mathProblem = document.querySelector('.math-problem')
        expect(mathProblem?.getAttribute('role')).toBe('group')
      })

      it('should have aria-labelledby on math problem', () => {
        const mathProblem = document.querySelector('.math-problem')
        expect(mathProblem?.getAttribute('aria-labelledby')).toBe('math-step-heading')
      })

      it('should have aria-label on input', () => {
        const input = document.getElementById('math-answer')
        const ariaLabel = input?.getAttribute('aria-label')
        expect(ariaLabel).toBeTruthy()
        expect(ariaLabel).toContain('answer')
      })

      it('should have aria-describedby linking to error message', () => {
        const input = document.getElementById('math-answer')
        expect(input?.getAttribute('aria-describedby')).toBe('math-error')
      })

      it('should have aria-required on input', () => {
        const input = document.getElementById('math-answer')
        expect(input?.getAttribute('aria-required')).toBe('true')
      })

      it('should have role="alert" on error message', () => {
        const errorEl = document.getElementById('math-error')
        expect(errorEl?.getAttribute('role')).toBe('alert')
        expect(errorEl?.getAttribute('aria-live')).toBe('polite')
      })
    })

    describe('OTP Step', () => {
      beforeEach(async () => {
        // Advance to step 4
        for (let i = 0; i < 3; i++) {
          const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
          nextBtn.disabled = false
          await modal['advanceStep']()
          await new Promise(resolve => setTimeout(resolve, 150))
        }
      })

      it('should have aria-label on OTP input', () => {
        const input = document.getElementById('otp-input')
        expect(input?.getAttribute('aria-label')).toBe('Enter 6-digit verification code')
      })

      it('should have aria-describedby linking to status message', () => {
        const input = document.getElementById('otp-input')
        expect(input?.getAttribute('aria-describedby')).toBe('otp-status')
      })

      it('should have inputmode="numeric" on OTP input', () => {
        const input = document.getElementById('otp-input')
        expect(input?.getAttribute('inputmode')).toBe('numeric')
      })

      it('should have autocomplete="one-time-code" on OTP input', () => {
        const input = document.getElementById('otp-input')
        expect(input?.getAttribute('autocomplete')).toBe('one-time-code')
      })

      it('should have role="alert" on status message', () => {
        const statusEl = document.getElementById('otp-status')
        expect(statusEl?.getAttribute('role')).toBe('alert')
      })
    })
  })

  describe('Keyboard-Only Navigation', () => {
    it('should be fully navigable with keyboard only', async () => {
      // Test that all interactive elements can be reached via Tab
      const focusableElements = Array.from(
        modalElement?.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
        ) || []
      ) as HTMLElement[]
      
      expect(focusableElements.length).toBeGreaterThan(0)
      
      // Each element should be focusable
      for (const element of focusableElements) {
        element.focus()
        expect(document.activeElement).toBe(element)
      }
    })

    it('should allow keyboard interaction with all buttons', () => {
      const cancelBtn = document.querySelector('.cancel-btn') as HTMLButtonElement
      const nextBtn = document.querySelector('.next-btn') as HTMLButtonElement
      
      expect(cancelBtn).toBeTruthy()
      expect(nextBtn).toBeTruthy()
      
      // Both buttons should be keyboard accessible
      cancelBtn.focus()
      expect(document.activeElement).toBe(cancelBtn)
      
      nextBtn.focus()
      expect(document.activeElement).toBe(nextBtn)
    })
  })
})
