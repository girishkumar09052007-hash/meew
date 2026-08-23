/**
 * Reason Input Step (Step 2 of 4)
 * 
 * Collects the user's reason for disabling the extension with minimum
 * 20-character validation. Provides real-time character counting and
 * visual feedback when the requirement is met.
 */

/**
 * Step component for collecting user's reason for disabling.
 * Requires minimum 20 characters to proceed.
 */
export class ReasonStep {
  private textarea: HTMLTextAreaElement | null = null
  private charCounter: HTMLElement | null = null
  private currentCharCount: HTMLElement | null = null
  private container: HTMLElement | null = null

  /**
   * Renders the reason input step UI.
   * @returns HTMLElement containing the step content
   */
  render(): HTMLElement {
    this.container = document.createElement('div')
    this.container.className = 'reason-step'
    
    // Create heading
    const heading = document.createElement('h2')
    heading.id = 'reason-step-heading'
    heading.textContent = 'Why do you want to disable Social Detox?'
    this.container.appendChild(heading)
    
    // Create hint
    const hint = document.createElement('p')
    hint.className = 'hint'
    hint.textContent = 'Take a moment to reflect on your decision (minimum 20 characters)'
    this.container.appendChild(hint)
    
    // Create textarea
    this.textarea = document.createElement('textarea')
    this.textarea.id = 'reason-input'
    this.textarea.rows = 4
    this.textarea.placeholder = 'I want to disable because...'
    this.textarea.setAttribute('aria-label', 'Reason for disabling Social Detox')
    this.textarea.setAttribute('aria-describedby', 'char-counter')
    this.textarea.setAttribute('aria-required', 'true')
    this.container.appendChild(this.textarea)
    
    // Create character counter
    this.charCounter = document.createElement('div')
    this.charCounter.id = 'char-counter'
    this.charCounter.className = 'char-counter'
    this.charCounter.setAttribute('aria-live', 'polite')
    this.charCounter.setAttribute('aria-atomic', 'true')
    
    this.currentCharCount = document.createElement('span')
    this.currentCharCount.className = 'current'
    this.currentCharCount.textContent = '0'
    
    this.charCounter.appendChild(this.currentCharCount)
    this.charCounter.appendChild(document.createTextNode(' / 20 characters'))
    this.container.appendChild(this.charCounter)
    
    return this.container
  }

  /**
   * Attaches event listeners for real-time validation.
   * @param onValidChange Callback invoked when validation state changes
   *                      Receives (isValid: boolean, text: string)
   */
  attachListeners(onValidChange: (valid: boolean, text: string) => void): void {
    if (!this.container || !this.textarea || !this.charCounter || !this.currentCharCount) {
      console.error('[ReasonStep] Container not rendered yet. Call render() first.')
      return
    }

    this.textarea.addEventListener('input', () => {
      const text = this.textarea!.value
      const count = text.length
      const valid = count >= 20

      // Update character counter display
      this.currentCharCount!.textContent = count.toString()

      // Add visual feedback when valid
      if (valid) {
        this.charCounter!.classList.add('valid')
      } else {
        this.charCounter!.classList.remove('valid')
      }

      // Notify parent of validation state change
      onValidChange(valid, text)
    })
  }

  /**
   * Retrieves the current value of the textarea.
   * @returns Trimmed text content
   */
  getValue(): string {
    return this.textarea?.value.trim() ?? ''
  }

  /**
   * Sets the value of the textarea (for session restoration).
   * @param text Text to populate the textarea with
   */
  setValue(text: string): void {
    if (this.textarea) {
      this.textarea.value = text
      // Trigger input event to update counter and validation
      this.textarea.dispatchEvent(new Event('input'))
    }
  }
}
