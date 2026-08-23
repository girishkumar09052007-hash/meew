/**
 * Challenge Modal Orchestrator
 * 
 * Main modal component that coordinates all steps of the disable protection challenge.
 * Manages UI state, step progression, session persistence, and keyboard interactions.
 */

import browser from 'webextension-polyfill'
import { BreathingStep } from './steps/breathing-step'
import { ReasonStep } from './steps/reason-step'
import { MathStep } from './steps/math-step'
import { OTPStep } from './steps/otp-step'
import { OTPService } from './otp-service'
import * as ChallengeSession from './challenge-session'
import { getRegisteredGmail } from '../storage'
import type { ChallengeModalState } from './types'

const CAT_MESSAGES: Record<number, string> = {
  1: "Let's take a deep breath together. You've got this! 🐱",
  2: "I'll miss you... but I understand if you need to go. Can you tell me why? 😿",
  3: "Are you sure about this? Prove you're thinking clearly! 🤔",
  4: "One last thing... I sent a code to your email. Enter it to proceed. 📧"
}

/**
 * Main Challenge Modal class that orchestrates the multi-step disable challenge.
 */
export class ChallengeModal {
  private state: ChallengeModalState
  private overlay: HTMLElement | null = null
  private modalContent: HTMLElement | null = null
  private stepContainer: HTMLElement | null = null
  private progressIndicator: HTMLElement | null = null
  private catMessage: HTMLElement | null = null
  private cancelBtn: HTMLButtonElement | null = null
  private nextBtn: HTMLButtonElement | null = null
  private srAnnouncement: HTMLElement | null = null
  
  // Step instances
  private breathingStep: BreathingStep | null = null
  private reasonStep: ReasonStep | null = null
  private mathStep: MathStep | null = null
  private otpStep: OTPStep | null = null
  
  // Callbacks
  public onComplete: (() => void) | null = null
  public onCancel: (() => void) | null = null
  
  // Focus trap elements
  private focusableElements: HTMLElement[] = []
  private firstFocusableElement: HTMLElement | null = null
  private lastFocusableElement: HTMLElement | null = null
  
  constructor() {
    this.state = {
      isOpen: false,
      currentStep: 1,
      stepData: {
        breathingComplete: false,
        reasonText: '',
        mathAnswer: null,
        otpEntered: ''
      }
    }
  }
  
  /**
   * Opens the challenge modal.
   * Loads any existing session and resumes from the last step if applicable.
   */
  async open(): Promise<void> {
    console.log('[ChallengeModal] Opening challenge modal')
    
    // Check if Gmail is registered for OTP
    const gmail = await getRegisteredGmail()
    if (!gmail) {
      console.error('[ChallengeModal] Gmail not registered')
      alert('Gmail Not Registered\n\nYou need to register your Gmail address in the extension settings before you can disable protection.')
      return
    }
    
    console.log('[ChallengeModal] Gmail registered, proceeding with modal creation')
    
    // Load existing session if available
    const session = await ChallengeSession.load()
    if (session) {
      console.log('[ChallengeModal] Resuming session from step', session.currentStep)
      this.state.currentStep = session.currentStep
      if (session.reasonText) {
        this.state.stepData.reasonText = session.reasonText
      }
    } else {
      console.log('[ChallengeModal] Starting new challenge session')
    }
    
    // Create and display modal
    this.createModal()
    this.state.isOpen = true
    
    console.log('[ChallengeModal] Modal created, displaying step', this.state.currentStep)
    
    // Display current step
    await this.displayStep(this.state.currentStep)
    
    // Setup focus trap
    this.setupFocusTrap()
    
    // Focus first element
    if (this.firstFocusableElement) {
      this.firstFocusableElement.focus()
    }
    
    console.log('[ChallengeModal] Modal fully initialized')
  }
  
  /**
   * Closes the modal and preserves session state.
   * Does not clear the session - allows resumption.
   */
  close(): void {
    if (this.overlay && this.overlay.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay)
    }
    
    this.state.isOpen = false
    this.cleanup()
  }
  
  /**
   * Cancels the challenge, closes modal, and cleans up all state.
   * Clears session data and OTP.
   */
  async cancel(): Promise<void> {
    console.log('[ChallengeModal] Challenge cancelled by user')
    
    // Clear session
    await ChallengeSession.clear()
    
    // Clear OTP
    await OTPService.clear()
    
    // Close modal
    this.close()
    
    // Notify parent
    if (this.onCancel) {
      this.onCancel()
    }
  }
  
  /**
   * Advances to the next step after validating the current step.
   */
  async advanceStep(): Promise<void> {
    const currentStep = this.state.currentStep
    console.log('[ChallengeModal] Attempting to advance from step', currentStep)
    
    // Validate current step before advancing
    if (!await this.validateCurrentStep()) {
      console.warn('[ChallengeModal] Step validation failed, cannot advance')
      return
    }
    
    console.log('[ChallengeModal] Step', currentStep, 'validated successfully')
    
    // Mark current step as completed
    await ChallengeSession.markStepCompleted(currentStep)
    
    // Advance to next step
    if (currentStep < 4) {
      const nextStep = (currentStep + 1) as 1 | 2 | 3 | 4
      this.state.currentStep = nextStep
      await ChallengeSession.updateCurrentStep(nextStep)
      console.log('[ChallengeModal] Advanced to step', nextStep)
      await this.displayStep(nextStep)
    } else {
      // Step 4 complete - finish challenge
      console.log('[ChallengeModal] All steps completed, finishing challenge')
      await this.completeChallenge()
    }
  }
  
  /**
   * Completes the challenge successfully.
   * Disables the extension, clears session and OTP, and closes modal.
   */
  async completeChallenge(): Promise<void> {
    console.log('[ChallengeModal] Challenge completed successfully')
    
    // Clear session
    await ChallengeSession.clear()
    
    // Clear OTP
    await OTPService.clear()
    
    // Close modal
    this.close()
    
    // Notify parent to disable extension
    if (this.onComplete) {
      this.onComplete()
    }
  }
  
  /**
   * Creates the modal DOM structure and injects it into the page.
   */
  private createModal(): void {
    // Create overlay
    this.overlay = document.createElement('div')
    this.overlay.id = 'challenge-modal'
    this.overlay.className = 'modal-overlay'
    this.overlay.setAttribute('role', 'dialog')
    this.overlay.setAttribute('aria-modal', 'true')
    this.overlay.setAttribute('aria-labelledby', 'modal-title')
    this.overlay.setAttribute('aria-describedby', 'modal-description')
    
    // Create modal content container
    this.modalContent = document.createElement('div')
    this.modalContent.className = 'modal-content'
    
    // Add hidden modal title for screen readers
    const modalTitle = document.createElement('h1')
    modalTitle.id = 'modal-title'
    modalTitle.className = 'sr-only'
    modalTitle.textContent = 'Disable Protection Challenge'
    this.modalContent.appendChild(modalTitle)
    
    // Add hidden modal description for screen readers
    const modalDescription = document.createElement('p')
    modalDescription.id = 'modal-description'
    modalDescription.className = 'sr-only'
    modalDescription.textContent = 'Complete all four steps to disable the Social Detox extension. Press Escape to cancel at any time.'
    this.modalContent.appendChild(modalDescription)
    
    // Progress indicator
    this.progressIndicator = document.createElement('div')
    this.progressIndicator.className = 'progress-indicator'
    this.progressIndicator.setAttribute('aria-live', 'polite')
    this.progressIndicator.setAttribute('aria-atomic', 'true')
    this.modalContent.appendChild(this.progressIndicator)
    
    // Cat character section
    const catCharacter = document.createElement('div')
    catCharacter.className = 'cat-character'
    
    const catImage = document.createElement('img')
    catImage.className = 'cat-image'
    catImage.src = browser.runtime.getURL('icons/cat-animated.gif')
    catImage.alt = 'Cute cat with big eyes'
    catImage.setAttribute('aria-hidden', 'true')
    catCharacter.appendChild(catImage)
    
    this.catMessage = document.createElement('p')
    this.catMessage.className = 'cat-message'
    catCharacter.appendChild(this.catMessage)
    
    this.modalContent.appendChild(catCharacter)
    
    // Screen reader announcement region for step changes
    this.srAnnouncement = document.createElement('div')
    this.srAnnouncement.className = 'sr-only'
    this.srAnnouncement.setAttribute('role', 'status')
    this.srAnnouncement.setAttribute('aria-live', 'assertive')
    this.srAnnouncement.setAttribute('aria-atomic', 'true')
    this.modalContent.appendChild(this.srAnnouncement)
    
    // Step container
    this.stepContainer = document.createElement('div')
    this.stepContainer.className = 'step-container'
    this.stepContainer.setAttribute('role', 'region')
    this.stepContainer.setAttribute('aria-live', 'polite')
    this.stepContainer.setAttribute('aria-atomic', 'true')
    this.stepContainer.setAttribute('aria-label', 'Challenge step content')
    this.modalContent.appendChild(this.stepContainer)
    
    // Modal actions (buttons)
    const modalActions = document.createElement('div')
    modalActions.className = 'modal-actions'
    
    this.cancelBtn = document.createElement('button')
    this.cancelBtn.type = 'button'
    this.cancelBtn.className = 'cancel-btn'
    this.cancelBtn.textContent = 'Cancel'
    this.cancelBtn.setAttribute('aria-label', 'Cancel and keep extension enabled')
    this.cancelBtn.addEventListener('click', () => this.cancel())
    modalActions.appendChild(this.cancelBtn)
    
    this.nextBtn = document.createElement('button')
    this.nextBtn.type = 'button'
    this.nextBtn.className = 'next-btn'
    this.nextBtn.textContent = 'Next'
    this.nextBtn.disabled = true
    this.nextBtn.addEventListener('click', () => this.advanceStep())
    modalActions.appendChild(this.nextBtn)
    
    this.modalContent.appendChild(modalActions)
    
    // Add modal content to overlay
    this.overlay.appendChild(this.modalContent)
    
    // Inject styles
    this.injectStyles()
    
    // Add to document (popup body)
    try {
      document.body.appendChild(this.overlay)
      console.log('[ChallengeModal] Modal overlay added to DOM')
    } catch (error) {
      console.error('[ChallengeModal] Failed to add modal to DOM:', error)
      throw error
    }
    
    // Setup keyboard handlers
    this.setupKeyboardHandlers()
  }
  
  /**
   * Displays the specified step and updates UI accordingly.
   */
  private async displayStep(step: 1 | 2 | 3 | 4): Promise<void> {
    if (!this.stepContainer || !this.progressIndicator || !this.catMessage || !this.nextBtn) {
      console.error('[ChallengeModal] Modal elements not initialized')
      return
    }
    
    // Update progress indicator
    this.progressIndicator.textContent = `Step ${step} of 4`
    
    // Update cat message
    this.catMessage.textContent = CAT_MESSAGES[step]
    
    // Announce step change to screen readers
    this.announceStepChange(step)
    
    // Clear step container
    this.stepContainer.innerHTML = ''
    
    // Reset next button
    this.nextBtn.disabled = true
    
    // Display appropriate step
    switch (step) {
      case 1:
        await this.displayBreathingStep()
        break
      case 2:
        await this.displayReasonStep()
        break
      case 3:
        await this.displayMathStep()
        break
      case 4:
        await this.displayOTPStep()
        break
    }
    
    // Update focus trap
    this.setupFocusTrap()
    
    // Focus the first focusable element in the new step
    setTimeout(() => {
      if (this.firstFocusableElement) {
        this.firstFocusableElement.focus()
      }
    }, 100)
  }
  
  /**
   * Announces step changes to screen readers.
   */
  private announceStepChange(step: 1 | 2 | 3 | 4): void {
    if (!this.srAnnouncement) return
    
    const stepNames = {
      1: 'Breathing Exercise',
      2: 'Reason Input',
      3: 'Math Problem',
      4: 'OTP Verification'
    }
    
    const announcement = `Now on step ${step} of 4: ${stepNames[step]}. ${CAT_MESSAGES[step]}`
    
    // Clear and set announcement (forces screen reader to announce)
    this.srAnnouncement.textContent = ''
    setTimeout(() => {
      if (this.srAnnouncement) {
        this.srAnnouncement.textContent = announcement
      }
    }, 100)
  }
  
  /**
   * Displays Step 1: Breathing Exercise
   */
  private async displayBreathingStep(): Promise<void> {
    this.breathingStep = new BreathingStep()
    const stepElement = this.breathingStep.render()
    this.stepContainer!.appendChild(stepElement)
    
    // Update button text
    this.nextBtn!.textContent = 'Next'
    
    // Start breathing timer
    this.breathingStep.start(() => {
      // Enable next button when complete
      this.nextBtn!.disabled = false
      this.state.stepData.breathingComplete = true
    })
  }
  
  /**
   * Displays Step 2: Reason Input
   */
  private async displayReasonStep(): Promise<void> {
    this.reasonStep = new ReasonStep()
    const stepElement = this.reasonStep.render()
    this.stepContainer!.appendChild(stepElement)
    
    // Update button text
    this.nextBtn!.textContent = 'Next'
    
    // Restore saved reason if resuming
    if (this.state.stepData.reasonText) {
      this.reasonStep.setValue(this.state.stepData.reasonText)
    }
    
    // Attach listeners
    this.reasonStep.attachListeners((valid, text) => {
      this.nextBtn!.disabled = !valid
      this.state.stepData.reasonText = text
      
      // Save to session
      if (valid) {
        ChallengeSession.save({ reasonText: text })
      }
    })
  }
  
  /**
   * Displays Step 3: Math Problem
   */
  private async displayMathStep(): Promise<void> {
    this.mathStep = new MathStep()
    const stepElement = this.mathStep.render()
    this.stepContainer!.appendChild(stepElement)
    
    // Update button text
    this.nextBtn!.textContent = 'Next'
    
    // Attach listeners
    this.mathStep.attachListeners(() => {
      // Enable next button when correct
      this.nextBtn!.disabled = false
      this.state.stepData.mathAnswer = this.mathStep!.getValue()
    })
  }
  
  /**
   * Displays Step 4: OTP Verification
   */
  private async displayOTPStep(): Promise<void> {
    const gmail = await getRegisteredGmail()
    if (!gmail) {
      this.showGmailRegistrationError()
      return
    }
    
    // Generate and send OTP
    try {
      const result = await OTPService.sendOTP(gmail)
      if (!result.success) {
        console.error('[ChallengeModal] Failed to send OTP:', result.error)
        this.showErrorInModal(
          'Failed to Send OTP',
          result.error || 'Could not send the verification code to your email. Please try again.',
          'Retry',
          () => this.displayOTPStep()
        )
        return
      }
      console.log('[ChallengeModal] OTP sent to', this.maskEmail(gmail))
    } catch (error) {
      console.error('[ChallengeModal] Failed to send OTP:', error)
      this.showErrorInModal(
        'Failed to Send OTP',
        'Could not send the verification code to your email. Please try again.',
        'Retry',
        () => this.displayOTPStep()
      )
      return
    }
    
    this.otpStep = new OTPStep(gmail)
    const stepElement = this.otpStep.render()
    this.stepContainer!.appendChild(stepElement)
    
    // Update button text for final step
    this.nextBtn!.textContent = 'Disable Extension'
    
    // Attach listeners
    this.otpStep.attachListeners(
      async (otp) => {
        const result = await OTPService.verify(otp)
        if (result.valid) {
          this.otpStep!.showSuccess()
          this.nextBtn!.disabled = false
          this.state.stepData.otpEntered = otp
        } else {
          this.otpStep!.showError(result.error || 'Invalid code')
          this.nextBtn!.disabled = true
        }
      },
      async () => {
        // Resend OTP
        this.otpStep!.clearStatus()
        const result = await OTPService.sendOTP(gmail)
        if (result.success) {
          this.otpStep!.showInfo('New code sent!')
        } else {
          this.otpStep!.showError(result.error || 'Failed to resend code')
        }
      }
    )
  }
  
  /**
   * Validates the current step before allowing progression.
   */
  private async validateCurrentStep(): Promise<boolean> {
    switch (this.state.currentStep) {
      case 1:
        return this.state.stepData.breathingComplete
      case 2:
        return this.state.stepData.reasonText.length >= 20
      case 3:
        return this.mathStep?.validateAnswer() ?? false
      case 4:
        return await OTPService.verify(this.state.stepData.otpEntered)
      default:
        return false
    }
  }
  
  /**
   * Sets up keyboard event handlers for the modal.
   */
  private setupKeyboardHandlers(): void {
    if (!this.overlay) return
    
    const handleKeyDown = (e: KeyboardEvent) => {
      // ESC key - cancel
      if (e.key === 'Escape') {
        e.preventDefault()
        this.cancel()
        return
      }
      
      // Enter key - advance if next button is enabled and not in a textarea
      if (e.key === 'Enter') {
        const target = e.target as HTMLElement
        
        // Don't intercept Enter in textareas (allow line breaks)
        if (target.tagName === 'TEXTAREA') {
          return
        }
        
        // If next button is enabled, advance
        if (this.nextBtn && !this.nextBtn.disabled) {
          e.preventDefault()
          this.advanceStep()
          return
        }
      }
      
      // Tab key - handle focus trap
      if (e.key === 'Tab') {
        this.handleTabKey(e)
      }
    }
    
    this.overlay.addEventListener('keydown', handleKeyDown)
  }
  
  /**
   * Handles Tab key navigation to trap focus within modal.
   */
  private handleTabKey(e: KeyboardEvent): void {
    if (!this.firstFocusableElement || !this.lastFocusableElement) return
    
    if (e.shiftKey) {
      // Shift + Tab
      if (document.activeElement === this.firstFocusableElement) {
        e.preventDefault()
        this.lastFocusableElement.focus()
      }
    } else {
      // Tab
      if (document.activeElement === this.lastFocusableElement) {
        e.preventDefault()
        this.firstFocusableElement.focus()
      }
    }
  }
  
  /**
   * Sets up focus trap by identifying all focusable elements.
   */
  private setupFocusTrap(): void {
    if (!this.modalContent) return
    
    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'textarea:not([disabled])',
      'select:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])'
    ]
    
    this.focusableElements = Array.from(
      this.modalContent.querySelectorAll(focusableSelectors.join(','))
    ) as HTMLElement[]
    
    if (this.focusableElements.length > 0) {
      this.firstFocusableElement = this.focusableElements[0]
      this.lastFocusableElement = this.focusableElements[this.focusableElements.length - 1]
    }
  }
  
  /**
   * Shows a user-friendly error message in the modal.
   * @param title Error title
   * @param message Error message
   * @param actionText Optional action button text
   * @param onAction Optional action button callback
   */
  private showErrorInModal(
    title: string,
    message: string,
    actionText?: string,
    onAction?: () => void
  ): void {
    if (!this.stepContainer) return
    
    console.error(`[ChallengeModal] Error: ${title} - ${message}`)
    
    this.stepContainer.innerHTML = `
      <div class="error-container">
        <div class="error-icon">⚠️</div>
        <h3 class="error-title">${title}</h3>
        <p class="error-message">${message}</p>
        ${actionText ? `<button class="error-action-btn" type="button">${actionText}</button>` : ''}
      </div>
    `
    
    if (actionText && onAction) {
      const actionBtn = this.stepContainer.querySelector('.error-action-btn')
      if (actionBtn) {
        actionBtn.addEventListener('click', onAction)
      }
    }
  }
  
  /**
   * Cleans up step instances and event listeners.
   */
  private cleanup(): void {
    if (this.breathingStep) {
      this.breathingStep.destroy()
      this.breathingStep = null
    }
    
    this.reasonStep = null
    this.mathStep = null
    this.otpStep = null
    
    this.overlay = null
    this.modalContent = null
    this.stepContainer = null
    this.progressIndicator = null
    this.catMessage = null
    this.cancelBtn = null
    this.nextBtn = null
    this.srAnnouncement = null
    this.focusableElements = []
    this.firstFocusableElement = null
    this.lastFocusableElement = null
  }
  
  /**
   * Masks an email address for display (e.g., "j***@gmail.com").
   */
  private maskEmail(email: string): string {
    const [local, domain] = email.split('@')
    if (local.length <= 2) {
      return `${local[0]}***@${domain}`
    }
    return `${local[0]}${'*'.repeat(local.length - 1)}@${domain}`
  }
  
  /**
   * Shows an error when Gmail is not registered.
   */
  private showGmailRegistrationError(): void {
    this.showErrorInModal(
      'Gmail Not Registered',
      'You need to register your Gmail address in the extension settings before you can disable protection.',
      'Go to Settings',
      () => {
        this.close()
        chrome.runtime.openOptionsPage?.()
      }
    )
  }
  
  /**
   * Injects CSS styles for the modal into the document head.
   */
  private injectStyles(): void {
    // Check if styles already injected
    if (document.getElementById('challenge-modal-styles')) {
      return
    }
    
    const styleElement = document.createElement('style')
    styleElement.id = 'challenge-modal-styles'
    styleElement.textContent = `
      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        backdrop-filter: blur(4px);
      }

      .modal-content {
        background: white;
        border-radius: 16px;
        padding: 32px;
        max-width: 500px;
        width: 90%;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.3s ease-out;
        max-height: 90vh;
        overflow-y: auto;
      }

      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translateY(-20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .progress-indicator {
        text-align: center;
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 16px;
        font-weight: 600;
      }

      .cat-character {
        text-align: center;
        margin-bottom: 24px;
      }

      .cat-image {
        width: 120px;
        height: 120px;
        object-fit: cover;
        border-radius: 50%;
        margin-bottom: 12px;
        display: block;
        margin-left: auto;
        margin-right: auto;
      }

      .cat-message {
        font-size: 16px;
        color: #374151;
        margin: 0;
        font-weight: 500;
        line-height: 1.5;
      }

      .step-container {
        margin-bottom: 24px;
        min-height: 200px;
      }

      .modal-actions {
        display: flex;
        gap: 12px;
        justify-content: flex-end;
      }

      .cancel-btn {
        padding: 10px 20px;
        background: #f3f4f6;
        color: #374151;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
        transition: background 0.2s ease;
      }

      .cancel-btn:hover {
        background: #e5e7eb;
      }

      .cancel-btn:active {
        transform: scale(0.98);
      }

      .next-btn {
        padding: 10px 20px;
        background: #8b5cf6;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
        transition: all 0.2s ease;
      }

      .next-btn:disabled {
        background: #d1d5db;
        cursor: not-allowed;
        opacity: 0.6;
      }

      .next-btn:not(:disabled):hover {
        background: #7c3aed;
      }

      .next-btn:not(:disabled):active {
        transform: scale(0.98);
      }

      /* Screen reader only content */
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border-width: 0;
      }

      /* Reason Step Styles */
      .reason-step {
        padding: 20px 0;
      }

      .reason-step h2 {
        font-size: 20px;
        font-weight: 600;
        color: #374151;
        margin: 0 0 12px 0;
        text-align: center;
      }

      .reason-step .hint {
        font-size: 14px;
        color: #6b7280;
        margin: 0 0 16px 0;
        text-align: center;
      }

      .reason-step textarea {
        width: 100%;
        padding: 12px;
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        font-size: 14px;
        font-family: inherit;
        resize: vertical;
        min-height: 100px;
        box-sizing: border-box;
        transition: border-color 0.2s ease;
      }

      .reason-step textarea:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
      }

      .char-counter {
        text-align: right;
        font-size: 12px;
        color: #9ca3af;
        margin-top: 4px;
        font-weight: 500;
      }

      .char-counter.valid {
        color: #22c55e;
        font-weight: 600;
      }

      /* Math Step Styles */
      .math-step {
        padding: 20px 0;
        text-align: center;
      }

      .math-step h2 {
        font-size: 20px;
        font-weight: 600;
        color: #374151;
        margin: 0 0 12px 0;
      }

      .math-step .hint {
        font-size: 14px;
        color: #6b7280;
        margin: 0 0 24px 0;
      }

      .math-problem {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        font-size: 32px;
        font-weight: 700;
        margin: 24px 0;
        color: #374151;
      }

      .math-problem input {
        width: 100px;
        padding: 12px;
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        font-size: 32px;
        font-weight: 700;
        text-align: center;
        transition: border-color 0.2s ease;
      }

      .math-problem input:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
      }

      .error-message {
        color: #ef4444;
        font-size: 14px;
        text-align: center;
        margin-top: 8px;
        font-weight: 500;
      }

      .success-message {
        color: #22c55e;
        font-size: 14px;
        text-align: center;
        margin-top: 8px;
        font-weight: 600;
      }

      @media (max-width: 480px) {
        .modal-content {
          padding: 24px;
          width: 95%;
        }

        .cat-image {
          width: 80px;
          height: 80px;
        }

        .cat-message {
          font-size: 14px;
        }

        .step-container {
          min-height: 150px;
        }
      }

      /* Error Container Styles */
      .error-container {
        text-align: center;
        padding: 32px 20px;
      }

      .error-icon {
        font-size: 64px;
        margin-bottom: 16px;
      }

      .error-title {
        font-size: 20px;
        font-weight: 600;
        color: #ef4444;
        margin: 0 0 12px 0;
      }

      .error-message {
        font-size: 14px;
        color: #6b7280;
        line-height: 1.6;
        margin: 0 0 24px 0;
      }

      .error-action-btn {
        padding: 10px 24px;
        background: #ef4444;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
        transition: background 0.2s ease;
      }

      .error-action-btn:hover {
        background: #dc2626;
      }

      .error-action-btn:active {
        transform: scale(0.98);
      }
    `
    
    document.head.appendChild(styleElement)
  }
}
