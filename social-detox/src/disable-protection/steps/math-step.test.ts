/**
 * Unit tests for MathStep component.
 * Tests problem generation, validation, and user interaction.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { MathStep } from './math-step'

describe('MathStep', () => {
  let mathStep: MathStep
  
  beforeEach(() => {
    mathStep = new MathStep()
    // Set up DOM
    document.body.innerHTML = ''
  })
  
  describe('generateProblem', () => {
    it('should generate numbers between 10 and 50', () => {
      mathStep.generateProblem()
      
      // Access private properties via type assertion for testing
      const step = mathStep as any
      
      expect(step.num1).toBeGreaterThanOrEqual(10)
      expect(step.num1).toBeLessThanOrEqual(50)
      expect(step.num2).toBeGreaterThanOrEqual(10)
      expect(step.num2).toBeLessThanOrEqual(50)
    })
    
    it('should calculate correct answer', () => {
      mathStep.generateProblem()
      
      const step = mathStep as any
      expect(step.correctAnswer).toBe(step.num1 + step.num2)
    })
    
    it('should generate different problems on multiple calls', () => {
      mathStep.generateProblem()
      const step = mathStep as any
      const firstProblem = { num1: step.num1, num2: step.num2 }
      
      // Generate multiple problems to ensure randomness
      let foundDifferent = false
      for (let i = 0; i < 10; i++) {
        mathStep.generateProblem()
        if (step.num1 !== firstProblem.num1 || step.num2 !== firstProblem.num2) {
          foundDifferent = true
          break
        }
      }
      
      expect(foundDifferent).toBe(true)
    })
  })
  
  describe('render', () => {
    it('should create a container with math-step class', () => {
      const container = mathStep.render()
      
      expect(container.className).toBe('math-step')
    })
    
    it('should display the problem numbers', () => {
      const container = mathStep.render()
      const step = mathStep as any
      
      const numbers = container.querySelectorAll('.number')
      expect(numbers.length).toBe(2)
      expect(numbers[0].textContent).toBe(step.num1.toString())
      expect(numbers[1].textContent).toBe(step.num2.toString())
    })
    
    it('should include an input field', () => {
      const container = mathStep.render()
      
      const input = container.querySelector('#math-answer') as HTMLInputElement
      expect(input).toBeTruthy()
      expect(input.type).toBe('number')
    })
    
    it('should include an error message element', () => {
      const container = mathStep.render()
      
      const errorEl = container.querySelector('#math-error')
      expect(errorEl).toBeTruthy()
      expect(errorEl?.getAttribute('role')).toBe('alert')
    })
    
    it('should have proper ARIA labels', () => {
      const container = mathStep.render()
      
      const problemDiv = container.querySelector('.math-problem')
      expect(problemDiv?.getAttribute('aria-label')).toBe('Math problem')
      
      const input = container.querySelector('#math-answer')
      expect(input?.getAttribute('aria-label')).toBe('Answer')
      expect(input?.getAttribute('aria-describedby')).toBe('math-error')
    })
  })
  
  describe('attachListeners', () => {
    it('should call onCorrect when correct answer is entered', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      const onCorrect = vi.fn()
      mathStep.attachListeners(onCorrect)
      
      const step = mathStep as any
      const input = document.getElementById('math-answer') as HTMLInputElement
      
      // Enter correct answer
      input.value = step.correctAnswer.toString()
      input.dispatchEvent(new Event('input'))
      
      expect(onCorrect).toHaveBeenCalledTimes(1)
    })
    
    it('should not call onCorrect for incorrect answer', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      const onCorrect = vi.fn()
      mathStep.attachListeners(onCorrect)
      
      const step = mathStep as any
      const input = document.getElementById('math-answer') as HTMLInputElement
      
      // Enter incorrect answer
      input.value = (step.correctAnswer + 1).toString()
      input.dispatchEvent(new Event('input'))
      
      expect(onCorrect).not.toHaveBeenCalled()
    })
    
    it('should show success message on correct answer', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const step = mathStep as any
      const input = document.getElementById('math-answer') as HTMLInputElement
      const errorEl = document.getElementById('math-error')
      
      // Enter correct answer
      input.value = step.correctAnswer.toString()
      input.dispatchEvent(new Event('input'))
      
      expect(errorEl?.textContent).toBe('✓ Correct!')
      expect(errorEl?.className).toBe('success-message')
    })
    
    it('should accept only numeric input', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const input = document.getElementById('math-answer') as HTMLInputElement
      
      // Try to enter non-numeric character
      const event = new KeyboardEvent('keypress', { key: 'a' })
      const preventDefaultSpy = vi.spyOn(event, 'preventDefault')
      
      input.dispatchEvent(event)
      
      expect(preventDefaultSpy).toHaveBeenCalled()
    })
    
    it('should allow numeric input', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const input = document.getElementById('math-answer') as HTMLInputElement
      
      // Try to enter numeric character
      const event = new KeyboardEvent('keypress', { key: '5' })
      const preventDefaultSpy = vi.spyOn(event, 'preventDefault')
      
      input.dispatchEvent(event)
      
      expect(preventDefaultSpy).not.toHaveBeenCalled()
    })
  })
  
  describe('validateAnswer', () => {
    it('should return true for correct answer', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const step = mathStep as any
      const input = document.getElementById('math-answer') as HTMLInputElement
      
      input.value = step.correctAnswer.toString()
      
      expect(mathStep.validateAnswer()).toBe(true)
    })
    
    it('should return false for incorrect answer', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const step = mathStep as any
      const input = document.getElementById('math-answer') as HTMLInputElement
      
      input.value = (step.correctAnswer + 1).toString()
      
      expect(mathStep.validateAnswer()).toBe(false)
    })
    
    it('should return false for invalid input', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const input = document.getElementById('math-answer') as HTMLInputElement
      input.value = ''
      
      expect(mathStep.validateAnswer()).toBe(false)
    })
    
    it('should show error message for incorrect answer', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const step = mathStep as any
      const input = document.getElementById('math-answer') as HTMLInputElement
      const errorEl = document.getElementById('math-error')
      
      input.value = (step.correctAnswer + 1).toString()
      mathStep.validateAnswer()
      
      expect(errorEl?.textContent).toBe('✗ Incorrect. Try this new problem:')
      expect(errorEl?.className).toBe('error-message')
    })
    
    it('should generate new problem after incorrect answer', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const step = mathStep as any
      const originalNum1 = step.num1
      const originalNum2 = step.num2
      const input = document.getElementById('math-answer') as HTMLInputElement
      
      input.value = (step.correctAnswer + 1).toString()
      mathStep.validateAnswer()
      
      // Problem should be different (with high probability)
      const newNum1 = step.num1
      const newNum2 = step.num2
      
      // At least one number should be different
      expect(newNum1 !== originalNum1 || newNum2 !== originalNum2).toBe(true)
    })
    
    it('should clear input after generating new problem', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const step = mathStep as any
      const input = document.getElementById('math-answer') as HTMLInputElement
      
      input.value = (step.correctAnswer + 1).toString()
      mathStep.validateAnswer()
      
      expect(input.value).toBe('')
    })
  })
  
  describe('getValue', () => {
    it('should return the current answer as a number', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const input = document.getElementById('math-answer') as HTMLInputElement
      input.value = '42'
      
      expect(mathStep.getValue()).toBe(42)
    })
    
    it('should return null for invalid input', () => {
      const container = mathStep.render()
      document.body.appendChild(container)
      
      mathStep.attachListeners(() => {})
      
      const input = document.getElementById('math-answer') as HTMLInputElement
      input.value = ''
      
      expect(mathStep.getValue()).toBe(null)
    })
  })
  
  describe('edge cases', () => {
    it('should handle minimum values (10 + 10)', () => {
      // Mock Math.random to return 0
      const originalRandom = Math.random
      Math.random = () => 0
      
      mathStep.generateProblem()
      const step = mathStep as any
      
      expect(step.num1).toBe(10)
      expect(step.num2).toBe(10)
      expect(step.correctAnswer).toBe(20)
      
      Math.random = originalRandom
    })
    
    it('should handle maximum values (50 + 50)', () => {
      // Mock Math.random to return 0.9999...
      const originalRandom = Math.random
      Math.random = () => 0.9999999
      
      mathStep.generateProblem()
      const step = mathStep as any
      
      expect(step.num1).toBe(50)
      expect(step.num2).toBe(50)
      expect(step.correctAnswer).toBe(100)
      
      Math.random = originalRandom
    })
  })
})
