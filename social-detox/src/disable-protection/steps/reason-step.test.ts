/**
 * Unit tests for ReasonStep component
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ReasonStep } from './reason-step'

describe('ReasonStep', () => {
  let step: ReasonStep
  let container: HTMLElement

  beforeEach(() => {
    step = new ReasonStep()
    container = step.render()
    document.body.appendChild(container)
  })

  afterEach(() => {
    // Clean up DOM
    document.body.innerHTML = ''
  })

  describe('render()', () => {
    it('should create a container with reason-step class', () => {
      expect(container.className).toBe('reason-step')
    })

    it('should include a heading', () => {
      const heading = container.querySelector('h2')
      expect(heading).toBeTruthy()
      expect(heading?.textContent).toContain('Why do you want to disable')
    })

    it('should include a textarea with proper attributes', () => {
      const textarea = container.querySelector('textarea')
      expect(textarea).toBeTruthy()
      expect(textarea?.id).toBe('reason-input')
      expect(textarea?.getAttribute('aria-label')).toBeTruthy()
      expect(textarea?.getAttribute('aria-describedby')).toBe('char-counter')
      expect(textarea?.placeholder).toBeTruthy()
    })

    it('should include a character counter', () => {
      const counter = container.querySelector('#char-counter')
      expect(counter).toBeTruthy()
      expect(counter?.getAttribute('aria-live')).toBe('polite')
      expect(counter?.textContent).toContain('0')
      expect(counter?.textContent).toContain('20')
    })
  })

  describe('attachListeners()', () => {
    it('should call onValidChange with false when text is less than 20 characters', () => {
      const callback = vi.fn()
      step.attachListeners(callback)

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement
      textarea.value = 'Short text'
      textarea.dispatchEvent(new Event('input'))

      expect(callback).toHaveBeenCalledWith(false, 'Short text')
    })

    it('should call onValidChange with true when text is 20 or more characters', () => {
      const callback = vi.fn()
      step.attachListeners(callback)

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement
      textarea.value = 'This is a valid reason with more than twenty characters'
      textarea.dispatchEvent(new Event('input'))

      expect(callback).toHaveBeenCalledWith(true, 'This is a valid reason with more than twenty characters')
    })

    it('should update character counter in real-time', () => {
      const callback = vi.fn()
      step.attachListeners(callback)

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement
      const currentCount = container.querySelector('.current') as HTMLElement

      textarea.value = 'Hello'
      textarea.dispatchEvent(new Event('input'))
      expect(currentCount.textContent).toBe('5')

      textarea.value = 'Hello World'
      textarea.dispatchEvent(new Event('input'))
      expect(currentCount.textContent).toBe('11')
    })

    it('should add "valid" class when 20+ characters are entered', () => {
      const callback = vi.fn()
      step.attachListeners(callback)

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement
      const counter = container.querySelector('#char-counter') as HTMLElement

      textarea.value = 'This text has exactly twenty characters!'
      textarea.dispatchEvent(new Event('input'))

      expect(counter.classList.contains('valid')).toBe(true)
    })

    it('should remove "valid" class when text drops below 20 characters', () => {
      const callback = vi.fn()
      step.attachListeners(callback)

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement
      const counter = container.querySelector('#char-counter') as HTMLElement

      // First, add valid text
      textarea.value = 'This text has exactly twenty characters!'
      textarea.dispatchEvent(new Event('input'))
      expect(counter.classList.contains('valid')).toBe(true)

      // Then reduce to invalid length
      textarea.value = 'Short'
      textarea.dispatchEvent(new Event('input'))
      expect(counter.classList.contains('valid')).toBe(false)
    })
  })

  describe('getValue()', () => {
    it('should return empty string when no text is entered', () => {
      step.attachListeners(() => {})
      expect(step.getValue()).toBe('')
    })

    it('should return trimmed text value', () => {
      step.attachListeners(() => {})
      const textarea = container.querySelector('textarea') as HTMLTextAreaElement
      textarea.value = '  Some text with spaces  '
      expect(step.getValue()).toBe('Some text with spaces')
    })

    it('should return empty string if textarea is not found', () => {
      // Don't attach listeners, so textarea reference is null
      expect(step.getValue()).toBe('')
    })
  })

  describe('setValue()', () => {
    it('should populate the textarea with provided text', () => {
      const callback = vi.fn()
      step.attachListeners(callback)

      step.setValue('This is a restored reason text')

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.value).toBe('This is a restored reason text')
    })

    it('should trigger validation when setting value', () => {
      const callback = vi.fn()
      step.attachListeners(callback)

      step.setValue('This is a valid reason with more than twenty characters')

      expect(callback).toHaveBeenCalledWith(true, 'This is a valid reason with more than twenty characters')
    })

    it('should update character counter when setting value', () => {
      step.attachListeners(() => {})
      const currentCount = container.querySelector('.current') as HTMLElement

      step.setValue('Hello World')

      expect(currentCount.textContent).toBe('11')
    })
  })

  describe('accessibility', () => {
    it('should have proper ARIA labels', () => {
      const textarea = container.querySelector('textarea')
      expect(textarea?.getAttribute('aria-label')).toBeTruthy()
      expect(textarea?.getAttribute('aria-describedby')).toBe('char-counter')
    })

    it('should have aria-live region for character counter', () => {
      const counter = container.querySelector('#char-counter')
      expect(counter?.getAttribute('aria-live')).toBe('polite')
    })
  })
})
