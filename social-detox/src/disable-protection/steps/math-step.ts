/**
 * Math Step (Step 3) - Arithmetic Problem Validation
 * 
 * Generates random addition problems and validates user answers.
 * Generates new problems on incorrect answers to ensure deliberate intent.
 */

/**
 * Manages the math problem challenge step.
 * Generates random addition problems with numbers in the 10-50 range.
 */
export class MathStep {
  private num1: number = 0
  private num2: number = 0
  private correctAnswer: number = 0
  private input: HTMLInputElement | null = null
  private errorEl: HTMLElement | null = null
  private container: HTMLElement | null = null
  
  /**
   * Generates a new random addition problem.
   * Numbers are between 10 and 50 inclusive.
   */
  generateProblem(): void {
    this.num1 = Math.floor(Math.random() * 41) + 10  // 10-50
    this.num2 = Math.floor(Math.random() * 41) + 10  // 10-50
    this.correctAnswer = this.num1 + this.num2
  }
  
  /**
   * Renders the math problem step UI.
   * @returns HTMLElement containing the step content
   */
  render(): HTMLElement {
    this.generateProblem()
    
    const container = document.createElement('div')
    container.className = 'math-step'
    container.innerHTML = `
      <h2 id="math-step-heading">Solve this problem to continue</h2>
      <p class="hint">This ensures you're making a deliberate decision</p>
      <div class="math-problem" role="group" aria-labelledby="math-step-heading" aria-label="Math problem: ${this.num1} plus ${this.num2}">
        <span class="number" aria-label="${this.num1}">${this.num1}</span>
        <span class="operator" aria-label="plus">+</span>
        <span class="number" aria-label="${this.num2}">${this.num2}</span>
        <span class="equals" aria-label="equals">=</span>
        <input 
          type="number" 
          id="math-answer" 
          placeholder="?" 
          aria-label="Your answer to ${this.num1} plus ${this.num2}"
          aria-describedby="math-error"
          aria-required="true"
        />
      </div>
      <div id="math-error" class="error-message" role="alert" aria-live="polite" aria-atomic="true"></div>
    `
    
    this.container = container
    return container
  }
  
  /**
   * Attaches event listeners for answer validation.
   * Calls onCorrect callback when the user enters the correct answer.
   * @param onCorrect Callback to invoke when answer is correct
   */
  attachListeners(onCorrect: () => void): void {
    this.input = document.getElementById('math-answer') as HTMLInputElement
    this.errorEl = document.getElementById('math-error')
    
    if (!this.input || !this.errorEl) {
      console.error('[MathStep] Failed to find input or error elements')
      return
    }
    
    // Validate on input change
    this.input.addEventListener('input', () => {
      const answer = parseInt(this.input!.value)
      
      // Check if answer is correct
      if (!isNaN(answer) && answer === this.correctAnswer) {
        this.errorEl!.textContent = '✓ Correct!'
        this.errorEl!.className = 'success-message'
        onCorrect()
      }
    })
    
    // Allow only numeric input
    this.input.addEventListener('keypress', (e) => {
      // Allow: backspace, delete, tab, escape, enter, and numbers
      if (
        e.key === 'Backspace' ||
        e.key === 'Delete' ||
        e.key === 'Tab' ||
        e.key === 'Escape' ||
        e.key === 'Enter' ||
        /^\d$/.test(e.key)
      ) {
        return
      }
      e.preventDefault()
    })
  }
  
  /**
   * Validates the current answer.
   * If incorrect, displays error message and generates a new problem.
   * @returns true if answer is correct, false otherwise
   */
  validateAnswer(): boolean {
    if (!this.input) {
      console.error('[MathStep] Input element not found')
      return false
    }
    
    const answer = parseInt(this.input.value)
    
    // Check if answer is valid and correct
    if (isNaN(answer)) {
      this.showError('Please enter a number')
      return false
    }
    
    if (answer === this.correctAnswer) {
      this.showSuccess()
      return true
    }
    
    // Incorrect answer - show error and generate new problem
    this.showError('✗ Incorrect. Try this new problem:')
    this.regenerateProblem()
    
    return false
  }
  
  /**
   * Displays an error message.
   * @param message Error message to display
   */
  private showError(message: string): void {
    if (this.errorEl) {
      this.errorEl.textContent = message
      this.errorEl.className = 'error-message'
    }
  }
  
  /**
   * Displays a success message.
   */
  private showSuccess(): void {
    if (this.errorEl) {
      this.errorEl.textContent = '✓ Correct!'
      this.errorEl.className = 'success-message'
    }
  }
  
  /**
   * Generates a new problem and updates the UI.
   * Called when the user enters an incorrect answer.
   */
  private regenerateProblem(): void {
    if (!this.container) {
      console.error('[MathStep] Container not found for regeneration')
      return
    }
    
    // Generate new problem
    this.generateProblem()
    
    // Update the problem display
    const problemDiv = this.container.querySelector('.math-problem')
    if (problemDiv) {
      const numbers = problemDiv.querySelectorAll('.number')
      if (numbers.length >= 2) {
        numbers[0].textContent = this.num1.toString()
        numbers[0].setAttribute('aria-label', this.num1.toString())
        numbers[1].textContent = this.num2.toString()
        numbers[1].setAttribute('aria-label', this.num2.toString())
      }
    }
    
    // Clear the input and update its aria-label
    if (this.input) {
      this.input.value = ''
      this.input.setAttribute('aria-label', `Your answer to ${this.num1} plus ${this.num2}`)
      this.input.focus()
    }
  }
  
  /**
   * Gets the current answer value.
   * @returns The current answer as a number, or null if invalid
   */
  getValue(): number | null {
    if (!this.input) return null
    const answer = parseInt(this.input.value)
    return isNaN(answer) ? null : answer
  }
}
