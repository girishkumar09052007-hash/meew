import { sprites, EnhancedSpriteMetadata } from './assets/sprites.js'

/**
 * Configuration for individual animation behaviors
 */
export interface AnimationBehavior {
  name: string
  enabled: boolean
  frequency: [number, number] // min/max seconds between triggers
  duration: number // animation duration in ms
}

/**
 * Configuration for the realistic cat gatekeeper
 */
export interface RealisticCatConfig {
  container: HTMLElement
  spriteVariant?: 'tabby' | 'tuxedo' | 'custom'
  animationSpeed?: number
  enabledBehaviors?: AnimationBehavior[]
}

/**
 * Animation frame definition for CSS-based animations
 */
interface AnimationFrame {
  transform: string
  opacity?: number
  duration: number
  easing: string
}

/**
 * Behavior definition for sprite-based animations
 */
interface BehaviorDefinition {
  name: string
  frames: AnimationFrame[]
  loop: boolean
  randomDelay: [number, number]
}

/**
 * Cat state management for tracking current animation state
 */
interface CatState {
  position: { x: number; y: number }
  currentBehavior: string | null
  isAnimating: boolean
  lastBehaviorTime: number
  entryComplete: boolean
}

/**
 * Performance tracking for animation optimization
 */
interface PerformanceTracker {
  frameRate: number
  cpuUsage: number
  memoryUsage: number
  animationCount: number
  lastMeasurement: number
}

/**
 * Animation engine for managing sprite-based cat behaviors
 */
class AnimationEngine {
  private behaviors: Map<string, BehaviorDefinition> = new Map()
  private activeAnimations: Set<Animation> = new Set()
  private rafId: number = 0
  private performanceTracker: PerformanceTracker = {
    frameRate: 60,
    cpuUsage: 0,
    memoryUsage: 0,
    animationCount: 0,
    lastMeasurement: performance.now()
  }

  registerBehavior(behavior: BehaviorDefinition): void {
    this.behaviors.set(behavior.name, behavior)
  }

  async triggerBehavior(name: string, element: HTMLElement): Promise<void> {
    const behavior = this.behaviors.get(name)
    if (!behavior) return

    // Check performance before starting new animation
    if (this.performanceTracker.frameRate < 20) {
      console.warn('Performance degraded, skipping animation:', name)
      return
    }

    const keyframes = behavior.frames.map(frame => ({
      transform: frame.transform,
      opacity: frame.opacity ?? 1,
      offset: undefined
    }))

    const options: KeyframeAnimationOptions = {
      duration: behavior.frames.reduce((total, frame) => total + frame.duration, 0),
      easing: behavior.frames[0]?.easing || 'ease-in-out',
      fill: 'forwards'
    }

    try {
      const animation = element.animate(keyframes, options)
      this.activeAnimations.add(animation)
      this.performanceTracker.animationCount++

      animation.addEventListener('finish', () => {
        this.activeAnimations.delete(animation)
        this.performanceTracker.animationCount--
      })

      await animation.finished
    } catch (error) {
      console.warn('Animation failed:', name, error)
    }
  }

  stopAllAnimations(): void {
    this.activeAnimations.forEach(animation => {
      animation.cancel()
    })
    this.activeAnimations.clear()
    this.performanceTracker.animationCount = 0
  }

  updatePerformance(): void {
    const now = performance.now()
    const deltaTime = now - this.performanceTracker.lastMeasurement
    
    if (deltaTime > 1000) { // Update every second
      this.performanceTracker.frameRate = Math.round(1000 / (deltaTime / 60))
      this.performanceTracker.lastMeasurement = now
      
      // Auto-throttle if performance is poor
      if (this.performanceTracker.frameRate < 20 && this.activeAnimations.size > 2) {
        console.warn('Performance degraded, stopping some animations')
        const animationsArray = Array.from(this.activeAnimations)
        animationsArray.slice(2).forEach(animation => animation.cancel())
      }
    }
  }

  cleanup(): void {
    this.stopAllAnimations()
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = 0
    }
  }
}

/**
 * Realistic cat gatekeeper implementation using sprite-based animations
 */
export class RealisticCat {
  private config: RealisticCatConfig
  private container: HTMLElement
  private catElement: HTMLElement | null = null
  private spriteElement: HTMLElement | null = null
  private animationEngine: AnimationEngine
  private state: CatState
  private behaviorTimers: Map<string, number> = new Map()
  private rafId: number = 0
  private mounted: boolean = false

  constructor(config: RealisticCatConfig) {
    this.config = {
      spriteVariant: 'tabby',
      animationSpeed: 1,
      enabledBehaviors: this.getDefaultBehaviors(),
      ...config
    }
    
    this.container = config.container
    this.animationEngine = new AnimationEngine()
    this.state = {
      position: { x: -300, y: 0 },
      currentBehavior: null,
      isAnimating: false,
      lastBehaviorTime: 0,
      entryComplete: false
    }

    this.setupBehaviors()
  }

  private getDefaultBehaviors(): AnimationBehavior[] {
    return [
      { name: 'breathing', enabled: true, frequency: [3, 5], duration: 2000 },
      { name: 'tailSwish', enabled: true, frequency: [8, 15], duration: 1500 },
      { name: 'blink', enabled: true, frequency: [4, 8], duration: 300 },
      { name: 'earTwitch', enabled: true, frequency: [10, 25], duration: 800 },
      { name: 'positionShift', enabled: true, frequency: [20, 45], duration: 1200 }
    ]
  }

  private setupBehaviors(): void {
    // Register breathing behavior
    this.animationEngine.registerBehavior({
      name: 'breathing',
      frames: [
        { transform: 'scale(1)', duration: 1000, easing: 'ease-in-out' },
        { transform: 'scale(1.02)', duration: 1000, easing: 'ease-in-out' }
      ],
      loop: true,
      randomDelay: [3000, 5000]
    })

    // Register tail swish behavior
    this.animationEngine.registerBehavior({
      name: 'tailSwish',
      frames: [
        { transform: 'rotate(0deg)', duration: 500, easing: 'ease-in-out' },
        { transform: 'rotate(10deg)', duration: 500, easing: 'ease-in-out' },
        { transform: 'rotate(-5deg)', duration: 500, easing: 'ease-in-out' }
      ],
      loop: false,
      randomDelay: [8000, 15000]
    })

    // Register blink behavior
    this.animationEngine.registerBehavior({
      name: 'blink',
      frames: [
        { transform: 'scaleY(1)', duration: 100, easing: 'ease-in' },
        { transform: 'scaleY(0.1)', duration: 100, easing: 'ease-out' },
        { transform: 'scaleY(1)', duration: 100, easing: 'ease-in' }
      ],
      loop: false,
      randomDelay: [4000, 8000]
    })

    // Register ear twitch behavior
    this.animationEngine.registerBehavior({
      name: 'earTwitch',
      frames: [
        { transform: 'rotate(0deg)', duration: 200, easing: 'ease-in-out' },
        { transform: 'rotate(5deg)', duration: 300, easing: 'ease-in-out' },
        { transform: 'rotate(-2deg)', duration: 300, easing: 'ease-in-out' }
      ],
      loop: false,
      randomDelay: [10000, 25000]
    })

    // Register position shift behavior
    this.animationEngine.registerBehavior({
      name: 'positionShift',
      frames: [
        { transform: 'translateX(0px)', duration: 600, easing: 'ease-in-out' },
        { transform: 'translateX(3px)', duration: 600, easing: 'ease-in-out' }
      ],
      loop: false,
      randomDelay: [20000, 45000]
    })
  }

  mount(): void {
    if (this.mounted) return

    this.createCatElement()
    this.setupEntryAnimation()
    this.mounted = true
  }

  unmount(): void {
    if (!this.mounted) return

    this.cleanup()
    this.mounted = false
  }

  pauseAnimations(): void {
    this.animationEngine.stopAllAnimations()
    this.clearBehaviorTimers()
  }

  resumeAnimations(): void {
    if (this.state.entryComplete) {
      this.startBehaviorLoop()
    }
  }

  private createCatElement(): void {
    // Create main cat container
    this.catElement = document.createElement('div')
    this.catElement.className = 'realistic-cat'
    this.catElement.style.cssText = `
      position: absolute;
      width: 280px;
      height: 280px;
      left: -300px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 10;
      pointer-events: none;
    `

    // Create sprite element
    this.spriteElement = document.createElement('div')
    this.spriteElement.className = 'cat-sprite'
    
    const spriteData = sprites[this.config.spriteVariant || 'tabby']
    if (spriteData) {
      this.setupSpriteElement(spriteData)
    } else {
      this.setupFallbackElement()
    }

    this.catElement.appendChild(this.spriteElement)
    this.container.appendChild(this.catElement)
  }

  private setupSpriteElement(spriteData: EnhancedSpriteMetadata): void {
    if (!this.spriteElement) return

    this.spriteElement.style.cssText = `
      width: 100%;
      height: 100%;
      background-image: url('${spriteData.dataUri}');
      background-size: ${spriteData.frameCount * 100}% 100%;
      background-position: 0% 0%;
      background-repeat: no-repeat;
      image-rendering: crisp-edges;
      filter: drop-shadow(0 8px 32px rgba(0, 0, 0, 0.3));
    `
  }

  private setupFallbackElement(): void {
    if (!this.spriteElement) return

    // Fallback to text-based cat if sprites fail
    this.spriteElement.style.cssText = `
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 120px;
      filter: drop-shadow(0 8px 32px rgba(0, 0, 0, 0.3));
    `
    this.spriteElement.textContent = '🐱'
    this.spriteElement.setAttribute('aria-label', 'Guardian Cat')
  }

  private setupEntryAnimation(): void {
    if (!this.catElement) return

    const entryDuration = 1500 // 1.5 seconds
    const startTime = performance.now()

    const animateEntry = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / entryDuration, 1)
      
      // Cubic-bezier easing (0.25, 0.46, 0.45, 0.94)
      const eased = this.cubicBezierEasing(progress, 0.25, 0.46, 0.45, 0.94)
      
      const xPos = -300 + (eased * 300)
      this.state.position.x = xPos
      
      if (this.catElement) {
        this.catElement.style.left = `${xPos}px`
      }

      if (progress >= 1) {
        this.state.entryComplete = true
        this.state.position.x = 0
        if (this.catElement) {
          this.catElement.style.left = '0px'
        }
        this.startBehaviorLoop()
      } else {
        this.rafId = requestAnimationFrame(animateEntry)
      }
    }

    this.rafId = requestAnimationFrame(animateEntry)
  }

  private cubicBezierEasing(t: number, x1: number, y1: number, x2: number, y2: number): number {
    // Simplified cubic-bezier approximation
    const cx = 3 * x1
    const bx = 3 * (x2 - x1) - cx
    const ax = 1 - cx - bx
    
    const cy = 3 * y1
    const by = 3 * (y2 - y1) - cy
    const ay = 1 - cy - by
    
    const cuberoot = (x: number) => Math.pow(x, 1/3)
    
    return ((ay * t + by) * t + cy) * t
  }

  private startBehaviorLoop(): void {
    if (!this.state.entryComplete || !this.catElement) return

    // Schedule random behaviors
    this.config.enabledBehaviors?.forEach(behavior => {
      if (behavior.enabled) {
        this.scheduleBehavior(behavior)
      }
    })

    // Start performance monitoring
    const monitorPerformance = () => {
      this.animationEngine.updatePerformance()
      if (this.mounted) {
        this.rafId = requestAnimationFrame(monitorPerformance)
      }
    }
    this.rafId = requestAnimationFrame(monitorPerformance)
  }

  private scheduleBehavior(behavior: AnimationBehavior): void {
    const [minDelay, maxDelay] = behavior.frequency
    const delay = (minDelay + Math.random() * (maxDelay - minDelay)) * 1000

    const timerId = window.setTimeout(() => {
      if (this.mounted && this.catElement && this.state.entryComplete) {
        this.animationEngine.triggerBehavior(behavior.name, this.catElement)
        // Reschedule the behavior
        this.scheduleBehavior(behavior)
      }
    }, delay)

    this.behaviorTimers.set(behavior.name, timerId)
  }

  private clearBehaviorTimers(): void {
    this.behaviorTimers.forEach(timerId => {
      clearTimeout(timerId)
    })
    this.behaviorTimers.clear()
  }

  private cleanup(): void {
    // Cancel animation frame
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = 0
    }

    // Clear behavior timers
    this.clearBehaviorTimers()

    // Stop all animations
    this.animationEngine.cleanup()

    // Remove DOM elements
    if (this.catElement && this.catElement.parentNode) {
      this.catElement.parentNode.removeChild(this.catElement)
    }

    // Reset state
    this.catElement = null
    this.spriteElement = null
    this.state = {
      position: { x: -300, y: 0 },
      currentBehavior: null,
      isAnimating: false,
      lastBehaviorTime: 0,
      entryComplete: false
    }
  }
}

/**
 * Factory function to create and mount a realistic cat (backward compatibility)
 * Returns a cleanup function to stop animations and dispose resources.
 */
export function createRealisticCat(config: RealisticCatConfig): () => void {
  const cat = new RealisticCat(config)
  cat.mount()
  
  return () => {
    cat.unmount()
  }
}
