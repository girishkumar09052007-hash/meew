/**
 * Unit tests for OTP Verification Step
 * 
 * Tests the OTP input validation, email masking, error/success display,
 * and resend functionality.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { OTPStep } from './otp-step'

describe('OTPStep', () => {
  let otpStep: OTPStep
  let container: HTMLElement

  beforeEach(() => {
    otpStep = new OTPStep()
    // Clear any existing styles from previous tests
    document.head.innerHTML = ''
    document.body.innerHTML = ''
  })

  describe('render', () => {
    it('should render the OTP step with masked email', () => {
      container = otpStep.render('john.doe@gmail.com')
      document.body.appendChild(container)

      expect(container.className).toBe('otp-step')
      expect(container.querySelector('h2')?.textContent).toBe('Final Verification')
      expect(container.innerHTML).toContain('jo***e@gmail.com')
    })

    it('should include expiry notice', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const expiryNotice = container.querySelector('.expiry-notice')
      expect(expiryNotice).toBeTruthy()
      expect(expiryNotice?.textContent).toContain('5 minutes')
    })

    it('should create OTP input with correct attributes', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      expect(input).toBeTruthy()
      expect(input.type).toBe('text')
      expect(input.maxLength).toBe(6)
      expect(input.pattern).toBe('[0-9]{6}')
      expect(input.placeholder).toBe('000000')
      expect(input.getAttribute('inputmode')).toBe('numeric')
      expect(input.getAttribute('autocomplete')).toBe('one-time-code')
    })

    it('should create status message container', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const statusEl = container.querySelector('#otp-status')
      expect(statusEl).toBeTruthy()
      expect(statusEl?.getAttribute('role')).toBe('alert')
    })

    it('should create resend button', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const resendBtn = container.querySelector('#resend-otp') as HTMLButtonElement
      expect(resendBtn).toBeTruthy()
      expect(resendBtn.textContent).toBe('Resend Code')
      expect(resendBtn.type).toBe('button')
    })

    it('should inject styles only once', () => {
      const firstRender = otpStep.render('test@gmail.com')
      document.body.appendChild(firstRender)
      
      const styleCountAfterFirst = document.head.querySelectorAll('style').length
      
      const secondStep = new OTPStep()
      const secondRender = secondStep.render('test2@gmail.com')
      document.body.appendChild(secondRender)
      
      const styleCountAfterSecond = document.head.querySelectorAll('style').length
      
      expect(styleCountAfterFirst).toBe(styleCountAfterSecond)
    })
  })

  describe('attachListeners', () => {
    it('should call onValidInput when 6 digits are entered', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      input.value = '123456'
      input.dispatchEvent(new Event('input'))

      expect(onValidInput).toHaveBeenCalledWith('123456')
    })

    it('should not call onValidInput for incomplete codes', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      input.value = '123'
      input.dispatchEvent(new Event('input'))

      expect(onValidInput).not.toHaveBeenCalled()
    })

    it('should filter out non-digit characters', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      input.value = '12a34b56'
      input.dispatchEvent(new Event('input'))

      expect(input.value).toBe('123456')
      expect(onValidInput).toHaveBeenCalledWith('123456')
    })

    it('should handle paste events and clean input', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      
      // Create a mock clipboard event
      const pasteEvent = new Event('paste') as ClipboardEvent
      Object.defineProperty(pasteEvent, 'clipboardData', {
        value: {
          getData: (type: string) => type === 'text' ? '12-34-56' : ''
        }
      })
      
      input.dispatchEvent(pasteEvent)

      expect(input.value).toBe('123456')
    })

    it('should call onResend when resend button is clicked', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const resendBtn = container.querySelector('#resend-otp') as HTMLButtonElement
      resendBtn.click()

      expect(onResend).toHaveBeenCalled()
    })

    it('should disable resend button temporarily after click', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const resendBtn = container.querySelector('#resend-otp') as HTMLButtonElement
      resendBtn.click()

      expect(resendBtn.disabled).toBe(true)
    })

    it('should clear input when resend is clicked', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      input.value = '123456'

      const resendBtn = container.querySelector('#resend-otp') as HTMLButtonElement
      resendBtn.click()

      expect(input.value).toBe('')
    })

    it('should show loading message when resend is clicked', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const resendBtn = container.querySelector('#resend-otp') as HTMLButtonElement
      resendBtn.click()

      const statusEl = container.querySelector('#otp-status')
      expect(statusEl?.textContent).toBe('Sending new code...')
      expect(statusEl?.className).toContain('info')
    })
  })

  describe('showError', () => {
    it('should display error message with correct styling', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      otpStep.showError('Invalid code')

      const statusEl = container.querySelector('#otp-status')
      expect(statusEl?.textContent).toBe('Invalid code')
      expect(statusEl?.className).toContain('error')
    })
  })

  describe('showSuccess', () => {
    it('should display success message with correct styling', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      otpStep.showSuccess()

      const statusEl = container.querySelector('#otp-status')
      expect(statusEl?.textContent).toBe('✓ Code verified!')
      expect(statusEl?.className).toContain('success')
    })
  })

  describe('showInfo', () => {
    it('should display info message with correct styling', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      otpStep.showInfo('Processing...')

      const statusEl = container.querySelector('#otp-status')
      expect(statusEl?.textContent).toBe('Processing...')
      expect(statusEl?.className).toContain('info')
    })
  })

  describe('clearStatus', () => {
    it('should clear status message', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      otpStep.showError('Error message')
      otpStep.clearStatus()

      const statusEl = container.querySelector('#otp-status')
      expect(statusEl?.textContent).toBe('')
    })
  })

  describe('getValue', () => {
    it('should return current input value', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      input.value = '123456'

      expect(otpStep.getValue()).toBe('123456')
    })

    it('should return empty string if no input', () => {
      expect(otpStep.getValue()).toBe('')
    })

    it('should trim whitespace', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      input.value = '  123456  '

      expect(otpStep.getValue()).toBe('123456')
    })
  })

  describe('clearInput', () => {
    it('should clear the input field', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      input.value = '123456'

      otpStep.clearInput()

      expect(input.value).toBe('')
    })
  })

  describe('focus', () => {
    it('should focus the input field', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      const focusSpy = vi.spyOn(input, 'focus')

      otpStep.focus()

      expect(focusSpy).toHaveBeenCalled()
    })
  })

  describe('maskEmail', () => {
    it('should mask standard email addresses correctly', () => {
      expect(otpStep.maskEmail('john.doe@gmail.com')).toBe('jo***e@gmail.com')
      expect(otpStep.maskEmail('alice@gmail.com')).toBe('al***e@gmail.com')
      expect(otpStep.maskEmail('bob123@gmail.com')).toBe('bo***3@gmail.com')
    })

    it('should handle short local parts', () => {
      expect(otpStep.maskEmail('ab@gmail.com')).toBe('a***@gmail.com')
      expect(otpStep.maskEmail('a@gmail.com')).toBe('a***@gmail.com')
    })

    it('should handle long local parts', () => {
      expect(otpStep.maskEmail('verylongemailaddress@gmail.com')).toBe('ve***s@gmail.com')
    })

    it('should handle different domains', () => {
      expect(otpStep.maskEmail('test@example.com')).toBe('te***t@example.com')
      expect(otpStep.maskEmail('user@company.co.uk')).toBe('us***r@company.co.uk')
    })

    it('should handle invalid email formats gracefully', () => {
      expect(otpStep.maskEmail('notanemail')).toBe('notanemail')
      expect(otpStep.maskEmail('')).toBe('')
      expect(otpStep.maskEmail('@gmail.com')).toBe('@gmail.com')
    })

    it('should handle emails with special characters', () => {
      expect(otpStep.maskEmail('user+tag@gmail.com')).toBe('us***g@gmail.com')
      expect(otpStep.maskEmail('first.last@gmail.com')).toBe('fi***t@gmail.com')
    })
  })

  describe('destroy', () => {
    it('should clean up references', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      otpStep.destroy()

      expect(otpStep.getValue()).toBe('')
    })
  })

  describe('accessibility', () => {
    it('should have proper ARIA labels', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      expect(input.getAttribute('aria-label')).toBe('Enter 6-digit verification code')
      expect(input.getAttribute('aria-describedby')).toBe('otp-status')
    })

    it('should have alert role on status message', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const statusEl = container.querySelector('#otp-status')
      expect(statusEl?.getAttribute('role')).toBe('alert')
    })
  })

  describe('input validation', () => {
    it('should accept only numeric input', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      
      // Try to enter letters
      input.value = 'abcdef'
      input.dispatchEvent(new Event('input'))
      expect(input.value).toBe('')

      // Try to enter mixed
      input.value = '12ab34'
      input.dispatchEvent(new Event('input'))
      expect(input.value).toBe('1234')
    })

    it('should limit input to 6 characters', () => {
      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      expect(input.maxLength).toBe(6)
    })

    it('should validate complete 6-digit codes', () => {
      const onValidInput = vi.fn()
      const onResend = vi.fn()

      container = otpStep.render('test@gmail.com')
      document.body.appendChild(container)
      otpStep.attachListeners(onValidInput, onResend)

      const input = container.querySelector('#otp-input') as HTMLInputElement
      
      // Valid 6-digit code
      input.value = '123456'
      input.dispatchEvent(new Event('input'))
      expect(onValidInput).toHaveBeenCalledWith('123456')

      onValidInput.mockClear()

      // Invalid: too short
      input.value = '12345'
      input.dispatchEvent(new Event('input'))
      expect(onValidInput).not.toHaveBeenCalled()
    })
  })
})
