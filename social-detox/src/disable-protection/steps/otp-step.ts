/**
 * OTP Verification Step (Step 4 of 4)
 * 
 * Displays OTP input field with masked email, validates 6-digit codes,
 * and provides resend functionality. This is the final verification step
 * before allowing the extension to be disabled.
 */

/**
 * Step component for OTP verification.
 * Handles input validation, error display, and resend functionality.
 */
export class OTPStep {
  private input: HTMLInputElement | null = null
  private statusEl: HTMLElement | null = null
  private resendBtn: HTMLButtonElement | null = null
  private container: HTMLElement | null = null
  private email: string
  private static stylesInjected = false

  /**
   * Creates a new OTPStep instance.
   * @param email The user's email address (will be masked for display)
   */
  constructor(email: string) {
    this.email = email
  }

  /**
   * Injects the CSS styles for the OTP step into the document head.
   * Only injects once per page load.
   * @private
   */
  private injectStyles(): void {
    if (OTPStep.stylesInjected) return

    const styleElement = document.createElement('style')
    styleElement.textContent = `
      .otp-step {
        text-align: center;
        padding: 20px;
      }

      .otp-step h2 {
        font-size: 24px;
        font-weight: 600;
        color: #374151;
        margin-bottom: 16px;
      }

      .otp-step .hint {
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 12px;
        line-height: 1.5;
      }

      .otp-step .hint strong {
        color: #374151;
        font-weight: 600;
      }

      .expiry-notice {
        font-size: 12px;
        color: #f59e0b;
        margin-bottom: 20px;
        font-weight: 500;
        background: #fffbeb;
        padding: 8px 12px;
        border-radius: 6px;
        display: inline-block;
      }

      #otp-input {
        width: 220px;
        padding: 16px;
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        font-size: 28px;
        font-weight: 700;
        text-align: center;
        letter-spacing: 8px;
        font-family: 'Courier New', monospace;
        transition: border-color 0.2s ease;
        margin-bottom: 12px;
      }

      #otp-input:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
      }

      #otp-input::placeholder {
        color: #d1d5db;
        letter-spacing: 4px;
      }

      .status-message {
        margin-top: 12px;
        font-size: 14px;
        min-height: 20px;
        font-weight: 500;
      }

      .status-message.error {
        color: #ef4444;
      }

      .status-message.success {
        color: #22c55e;
        font-weight: 600;
      }

      .status-message.info {
        color: #3b82f6;
      }

      .resend-btn {
        margin-top: 16px;
        padding: 10px 20px;
        background: transparent;
        color: #8b5cf6;
        border: 1px solid #8b5cf6;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 500;
        transition: all 0.2s ease;
      }

      .resend-btn:hover {
        background: #f5f3ff;
      }

      .resend-btn:active {
        transform: scale(0.98);
      }

      .resend-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      @media (max-width: 480px) {
        .otp-step h2 {
          font-size: 20px;
        }

        #otp-input {
          width: 180px;
          font-size: 24px;
          letter-spacing: 6px;
          padding: 12px;
        }

        .otp-step .hint {
          font-size: 13px;
        }
      }
    `
    
    document.head.appendChild(styleElement)
    OTPStep.stylesInjected = true
  }

  /**
   * Renders the OTP verification step UI.
   * @returns HTMLElement containing the step content
   */
  render(): HTMLElement {
    // Inject styles on first render
    this.injectStyles()

    const maskedEmail = this.maskEmail(this.email)
    
    this.container = document.createElement('div')
    this.container.className = 'otp-step'
    
    // Create heading
    const heading = document.createElement('h2')
    heading.textContent = 'Final Verification'
    this.container.appendChild(heading)
    
    // Create hint with masked email
    const hint = document.createElement('p')
    hint.className = 'hint'
    hint.innerHTML = `We've sent a 6-digit code to <strong>${maskedEmail}</strong>`
    this.container.appendChild(hint)
    
    // Create expiry notice
    const expiryNotice = document.createElement('p')
    expiryNotice.className = 'expiry-notice'
    expiryNotice.textContent = '⏱ Code expires in 5 minutes'
    this.container.appendChild(expiryNotice)
    
    // Create OTP input
    this.input = document.createElement('input')
    this.input.type = 'text'
    this.input.id = 'otp-input'
    this.input.maxLength = 6
    this.input.pattern = '[0-9]{6}'
    this.input.placeholder = '000000'
    this.input.setAttribute('aria-label', 'Enter 6-digit verification code')
    this.input.setAttribute('aria-describedby', 'otp-status')
    this.input.setAttribute('inputmode', 'numeric')
    this.input.setAttribute('autocomplete', 'one-time-code')
    this.container.appendChild(this.input)
    
    // Create status message container
    this.statusEl = document.createElement('div')
    this.statusEl.id = 'otp-status'
    this.statusEl.className = 'status-message'
    this.statusEl.setAttribute('role', 'alert')
    this.statusEl.setAttribute('aria-live', 'polite')
    this.statusEl.setAttribute('aria-atomic', 'true')
    this.container.appendChild(this.statusEl)
    
    // Create resend button
    this.resendBtn = document.createElement('button')
    this.resendBtn.id = 'resend-otp'
    this.resendBtn.className = 'resend-btn'
    this.resendBtn.type = 'button'
    this.resendBtn.textContent = 'Resend Code'
    this.container.appendChild(this.resendBtn)
    
    return this.container
  }

  /**
   * Attaches event listeners for input validation and resend functionality.
   * @param onValidInput Callback invoked when a valid 6-digit code is entered
   * @param onResend Callback invoked when the resend button is clicked
   */
  attachListeners(
    onValidInput: (code: string) => void,
    onResend: () => void
  ): void {
    if (!this.input || !this.resendBtn) {
      console.error('[OTPStep] Elements not found. Call render() first.')
      return
    }

    // Validate input on change
    this.input.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement
      let value = target.value

      // Allow only digits
      value = value.replace(/\D/g, '')
      target.value = value

      // Check if we have a complete 6-digit code
      if (value.length === 6 && /^\d{6}$/.test(value)) {
        onValidInput(value)
      }
    })

    // Handle paste events to clean input
    this.input.addEventListener('paste', (e) => {
      e.preventDefault()
      const pastedText = e.clipboardData?.getData('text') || ''
      const digits = pastedText.replace(/\D/g, '').slice(0, 6)
      if (this.input) {
        this.input.value = digits
        // Trigger input event to validate
        this.input.dispatchEvent(new Event('input'))
      }
    })

    // Resend button handler
    this.resendBtn.addEventListener('click', () => {
      // Disable button temporarily to prevent spam
      this.resendBtn!.disabled = true
      
      // Show loading state
      this.statusEl!.textContent = 'Sending new code...'
      this.statusEl!.className = 'status-message info'
      
      // Clear input
      if (this.input) {
        this.input.value = ''
      }
      
      // Call resend callback
      onResend()
      
      // Re-enable button after 3 seconds
      setTimeout(() => {
        if (this.resendBtn) {
          this.resendBtn.disabled = false
        }
      }, 3000)
    })
  }

  /**
   * Displays an error message to the user.
   * @param message Error message to display
   */
  showError(message: string): void {
    if (this.statusEl) {
      this.statusEl.textContent = message
      this.statusEl.className = 'status-message error'
    }
  }

  /**
   * Displays a success message indicating code verification succeeded.
   */
  showSuccess(): void {
    if (this.statusEl) {
      this.statusEl.textContent = '✓ Code verified!'
      this.statusEl.className = 'status-message success'
    }
  }

  /**
   * Displays an info message to the user.
   * @param message Info message to display
   */
  showInfo(message: string): void {
    if (this.statusEl) {
      this.statusEl.textContent = message
      this.statusEl.className = 'status-message info'
    }
  }

  /**
   * Clears the status message.
   */
  clearStatus(): void {
    if (this.statusEl) {
      this.statusEl.textContent = ''
      this.statusEl.className = 'status-message'
    }
  }

  /**
   * Gets the current OTP input value.
   * @returns The current OTP code entered by the user
   */
  getValue(): string {
    return this.input?.value.trim() ?? ''
  }

  /**
   * Clears the OTP input field.
   */
  clearInput(): void {
    if (this.input) {
      this.input.value = ''
    }
  }

  /**
   * Focuses the OTP input field.
   */
  focus(): void {
    if (this.input) {
      this.input.focus()
    }
  }

  /**
   * Masks an email address for privacy.
   * Shows first 2 characters, last 1 character of local part, and full domain.
   * Example: "john.doe@gmail.com" becomes "jo***e@gmail.com"
   * 
   * @param email The email address to mask
   * @returns Masked email address
   */
  maskEmail(email: string): string {
    const [local, domain] = email.split('@')
    
    if (!local || !domain) {
      // Invalid email format, return as-is
      return email
    }

    // Handle very short local parts
    if (local.length <= 3) {
      return `${local[0]}***@${domain}`
    }

    // Standard masking: first 2 chars + *** + last char
    const masked = local.slice(0, 2) + '***' + local.slice(-1)
    return `${masked}@${domain}`
  }

  /**
   * Cleans up resources when the step is no longer needed.
   */
  destroy(): void {
    this.input = null
    this.statusEl = null
    this.resendBtn = null
    this.container = null
  }
}
