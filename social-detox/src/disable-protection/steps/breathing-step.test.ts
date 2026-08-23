/**
 * Unit tests for BreathingStep
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { BreathingStep } from './breathing-step'

describe('BreathingStep', () => {
  let step: BreathingStep
  let container: HTMLElement

  beforeEach(() => {
    step = new BreathingStep()
    // Use fake timers to control time
    vi.useFakeTimers()
  })

  afterEach(() => {
    step.destroy()
    vi.restoreAllMocks()
  })

  describe('render()', () => {
    it('should create DOM structure with breathing animation', () => {
      container = step.render()

      expect(container.className).toBe('breathing-step')
      expect(container.querySelector('h2')?.textContent).toBe('Take a moment to breathe')
      expect(container.querySelector('.breathing-animation')).toBeTruthy()
      expect(container.querySelector('.breathing-circle')).toBeTruthy()
    })

    it('should display initial timer value of 30 seconds', () => {
      container = step.render()

      const secondsSpan = container.querySelector('.seconds')
      expect(secondsSpan?.textContent).toBe('30')
    })

    it('should include screen reader text', () => {
      container = step.render()

      const srText = container.querySelector('.sr-only')
      expect(srText).toBeTruthy()
      expect(srText?.textContent).toContain('30-second breathing exercise')
    })

    it('should mark animation as aria-hidden', () => {
      container = step.render()

      const animation = container.querySelector('.breathing-animation')
      expect(animation?.getAttribute('aria-hidden')).toBe('true')
    })

    it('should mark timer as aria-live region', () => {
      container = step.render()

      const timer = container.querySelector('.timer')
      expect(timer?.getAttribute('aria-live')).toBe('polite')
    })
  })

  describe('start()', () => {
    it('should start countdown timer', () => {
      container = step.render()
      const onComplete = vi.fn()

      step.start(onComplete)

      // Advance time by 1 second
      vi.advanceTimersByTime(1000)

      const secondsSpan = container.querySelector('.seconds')
      expect(secondsSpan?.textContent).toBe('29')
    })

    it('should update timer every second', () => {
      container = step.render()
      const onComplete = vi.fn()

      step.start(onComplete)

      // Advance time by 5 seconds
      vi.advanceTimersByTime(5000)

      const secondsSpan = container.querySelector('.seconds')
      expect(secondsSpan?.textContent).toBe('25')
    })

    it('should call onComplete callback after 30 seconds', () => {
      container = step.render()
      const onComplete = vi.fn()

      step.start(onComplete)

      // Advance time by 30 seconds
      vi.advanceTimersByTime(30000)

      expect(onComplete).toHaveBeenCalledTimes(1)
    })

    it('should stop timer after reaching 0', () => {
      container = step.render()
      const onComplete = vi.fn()

      step.start(onComplete)

      // Advance time by 30 seconds
      vi.advanceTimersByTime(30000)

      const secondsSpan = container.querySelector('.seconds')
      expect(secondsSpan?.textContent).toBe('0')

      // Advance more time - should not go negative
      vi.advanceTimersByTime(5000)
      expect(secondsSpan?.textContent).toBe('0')
      expect(onComplete).toHaveBeenCalledTimes(1) // Still only called once
    })

    it('should clear existing interval when called multiple times', () => {
      container = step.render()
      const onComplete1 = vi.fn()
      const onComplete2 = vi.fn()

      step.start(onComplete1)
      vi.advanceTimersByTime(5000)

      // Start again - should reset
      step.start(onComplete2)
      vi.advanceTimersByTime(30000)

      // Only the second callback should be called
      expect(onComplete1).not.toHaveBeenCalled()
      expect(onComplete2).toHaveBeenCalledTimes(1)
    })
  })

  describe('stop()', () => {
    it('should stop the countdown timer', () => {
      container = step.render()
      const onComplete = vi.fn()

      step.start(onComplete)
      vi.advanceTimersByTime(5000)

      step.stop()

      // Advance more time - timer should not update
      vi.advanceTimersByTime(10000)

      const secondsSpan = container.querySelector('.seconds')
      expect(secondsSpan?.textContent).toBe('25') // Stopped at 25
      expect(onComplete).not.toHaveBeenCalled()
    })

    it('should be safe to call multiple times', () => {
      step.stop()
      step.stop()
      // Should not throw
    })

    it('should be safe to call before start', () => {
      step.stop()
      // Should not throw
    })
  })

  describe('destroy()', () => {
    it('should stop timer and clear references', () => {
      container = step.render()
      const onComplete = vi.fn()

      step.start(onComplete)
      step.destroy()

      // Advance time - should not update or call callback
      vi.advanceTimersByTime(30000)
      expect(onComplete).not.toHaveBeenCalled()
    })
  })

  describe('timer accuracy', () => {
    it('should countdown from 30 to 0 exactly', () => {
      container = step.render()
      const onComplete = vi.fn()

      step.start(onComplete)

      // Check each second
      for (let i = 30; i > 0; i--) {
        const secondsSpan = container.querySelector('.seconds')
        expect(secondsSpan?.textContent).toBe(i.toString())
        vi.advanceTimersByTime(1000)
      }

      // Should be at 0 and completed
      const secondsSpan = container.querySelector('.seconds')
      expect(secondsSpan?.textContent).toBe('0')
      expect(onComplete).toHaveBeenCalledTimes(1)
    })
  })
})
