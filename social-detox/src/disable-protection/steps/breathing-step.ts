/**
 * Breathing Exercise Step (Step 1 of 4)
 * 
 * Displays a 30-second guided breathing animation with countdown timer.
 * This step encourages users to pause and reflect before disabling the extension.
 */

export class BreathingStep {
  private remainingSeconds: number = 30
  private intervalId: number | null = null
  private container: HTMLElement | null = null
  private timerElement: HTMLElement | null = null
  private static stylesInjected = false

  /**
   * Injects the CSS styles for the breathing step into the document head.
   * Only injects once per page load.
   * @private
   */
  private injectStyles(): void {
    if (BreathingStep.stylesInjected) return

    const styleElement = document.createElement('style')
    styleElement.textContent = `
      .breathing-step {
        text-align: center;
        padding: 20px;
      }

      .breathing-step h2 {
        font-size: 24px;
        font-weight: 600;
        color: #374151;
        margin-bottom: 32px;
      }

      .breathing-animation {
        width: 200px;
        height: 200px;
        margin: 0 auto 32px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .breathing-circle {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        animation: breathe 10s infinite ease-in-out;
        box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
      }

      @keyframes breathe {
        0% {
          transform: scale(1);
          opacity: 0.8;
        }
        40% {
          transform: scale(1.5);
          opacity: 1;
        }
        60% {
          transform: scale(1.5);
          opacity: 1;
        }
        100% {
          transform: scale(1);
          opacity: 0.8;
        }
      }

      .timer {
        text-align: center;
        font-size: 18px;
        color: #374151;
        margin-top: 16px;
        font-weight: 500;
      }

      .timer .seconds {
        font-weight: 700;
        color: #8b5cf6;
        font-size: 32px;
        display: inline-block;
        min-width: 50px;
        text-align: center;
      }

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

      @media (max-width: 480px) {
        .breathing-animation {
          width: 150px;
          height: 150px;
        }
        
        .breathing-step h2 {
          font-size: 20px;
        }
        
        .timer {
          font-size: 16px;
        }
        
        .timer .seconds {
          font-size: 28px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .breathing-circle {
          animation: breathe-reduced 10s infinite ease-in-out;
        }
        
        @keyframes breathe-reduced {
          0%, 100% {
            opacity: 0.8;
          }
          40%, 60% {
            opacity: 1;
          }
        }
      }
    `
    document.head.appendChild(styleElement)
    BreathingStep.stylesInjected = true
  }

  /**
   * Renders the breathing step DOM structure.
   * @returns HTMLElement containing the breathing animation and timer
   */
  render(): HTMLElement {
    // Inject styles on first render
    this.injectStyles()
    this.container = document.createElement('div')
    this.container.className = 'breathing-step'
    this.container.innerHTML = `
      <h2>Take a moment to breathe</h2>
      <div class="breathing-animation" aria-hidden="true">
        <div class="breathing-circle"></div>
      </div>
      <div class="timer" aria-live="polite">
        <span class="seconds">${this.remainingSeconds}</span> seconds remaining
      </div>
      <p class="sr-only">A 30-second breathing exercise is in progress. Please wait for the timer to complete.</p>
    `
    
    // Store reference to timer element for updates
    this.timerElement = this.container.querySelector('.timer')
    
    return this.container
  }

  /**
   * Starts the 30-second countdown timer.
   * @param onComplete Callback function called when the timer reaches 0
   */
  start(onComplete: () => void): void {
    // Clear any existing interval
    this.stop()
    
    // Start countdown
    this.intervalId = window.setInterval(() => {
      this.remainingSeconds--
      this.updateTimer()
      
      if (this.remainingSeconds === 0) {
        this.stop()
        onComplete()
      }
    }, 1000)
  }

  /**
   * Stops the countdown timer and clears the interval.
   */
  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  /**
   * Updates the timer display with the current remaining seconds.
   * @private
   */
  private updateTimer(): void {
    if (!this.timerElement) return
    
    const secondsSpan = this.timerElement.querySelector('.seconds')
    if (secondsSpan) {
      secondsSpan.textContent = this.remainingSeconds.toString()
    }
  }

  /**
   * Cleans up resources when the step is no longer needed.
   */
  destroy(): void {
    this.stop()
    this.container = null
    this.timerElement = null
  }
}
