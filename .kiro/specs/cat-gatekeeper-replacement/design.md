# Design Document

## Overview

The cat-gatekeeper-replacement feature transforms the social-detox browser extension's blocking experience by replacing the current sophisticated 3D robotic cat with a realistic, animated cat gatekeeper. This design leverages existing SVG sprite assets and CSS animations to create natural cat behaviors while maintaining optimal performance and cross-browser compatibility.

The new implementation eliminates Three.js dependency, reduces bundle size, and provides a more organic visual experience through sprite-based animations that simulate realistic cat movements including entry animations, breathing, tail swishing, and subtle position shifts.

## Architecture

### Component Structure

```
src/
├── cat-realistic.ts          # New realistic cat implementation
├── assets/
│   └── sprites.ts           # Existing SVG sprite assets (enhanced)
├── overlay.ts               # Modified to use realistic cat
└── cat3d.ts                 # Deprecated (removed)
```

### Core Architecture Principles

1. **Sprite-Based Animation System**: Utilizes existing SVG sprite infrastructure with frame-based animations
2. **CSS Transform Performance**: Leverages hardware-accelerated CSS transforms for smooth animations
3. **Modular Animation Engine**: Separates animation behaviors into composable, independent systems
4. **Resource Management**: Implements proper cleanup and memory management for animation loops
5. **Fallback Strategy**: Provides graceful degradation for unsupported browsers

### Integration Points

- **Overlay Component**: Replaces `createCat3D()` call with `createRealisticCat()`
- **Asset Pipeline**: Extends existing sprite generation system for cat animations
- **Animation Loop**: Integrates with browser's `requestAnimationFrame` for optimal performance
- **Cleanup System**: Maintains existing cleanup patterns for proper resource disposal

## Components and Interfaces

### RealisticCat Class

```typescript
interface RealisticCatConfig {
  container: HTMLElement
  spriteVariant?: 'tabby' | 'tuxedo' | 'custom'
  animationSpeed?: number
  enabledBehaviors?: AnimationBehavior[]
}

interface AnimationBehavior {
  name: string
  enabled: boolean
  frequency: [number, number] // min/max seconds between triggers
  duration: number // animation duration in ms
}

class RealisticCat {
  constructor(config: RealisticCatConfig)
  mount(): void
  unmount(): void
  pauseAnimations(): void
  resumeAnimations(): void
  private setupEntryAnimation(): void
  private startBehaviorLoop(): void
  private cleanup(): void
}
```

### Animation System

```typescript
interface AnimationFrame {
  transform: string
  opacity?: number
  duration: number
  easing: string
}

interface BehaviorDefinition {
  name: string
  frames: AnimationFrame[]
  loop: boolean
  randomDelay: [number, number]
}

class AnimationEngine {
  private behaviors: Map<string, BehaviorDefinition>
  private activeAnimations: Set<Animation>
  private rafId: number
  
  registerBehavior(behavior: BehaviorDefinition): void
  triggerBehavior(name: string): Promise<void>
  stopAllAnimations(): void
  cleanup(): void
}
```

### Sprite Enhancement

```typescript
interface EnhancedSpriteMetadata extends SpriteMetadata {
  behaviors: {
    idle: number[]      // frame indices for idle animation
    breathing: number[] // frame indices for breathing
    tailSwish: number[] // frame indices for tail movement
    blink: number[]     // frame indices for blinking
  }
  entryFrames?: number[] // frames for side entry animation
}
```

## Data Models

### Animation State Management

```typescript
interface CatState {
  position: { x: number; y: number }
  currentBehavior: string | null
  isAnimating: boolean
  lastBehaviorTime: number
  entryComplete: boolean
}

interface BehaviorQueue {
  scheduled: Array<{
    behavior: string
    triggerTime: number
    priority: number
  }>
  active: string | null
}
```

### Performance Metrics

```typescript
interface PerformanceTracker {
  frameRate: number
  cpuUsage: number
  memoryUsage: number
  animationCount: number
  lastMeasurement: number
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection Analysis

After analyzing all acceptance criteria, I identified several areas where properties could be consolidated to eliminate redundancy:

- **Dimensional and Layout Properties**: Requirements 1.3, 1.4, 6.4 all relate to container dimensions and positioning - consolidated into Property 2
- **Visual Quality Properties**: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6 all relate to visual appearance standards - consolidated into Properties 3 and 4  
- **Animation Timing Properties**: Requirements 3.1, 3.2, 3.3, 3.4 all relate to entry animation behavior - consolidated into Property 5
- **Performance Properties**: Requirements 3.5, 5.1, 5.2, 5.5, 5.6 all relate to performance standards - consolidated into Property 7
- **Behavior Properties**: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7 all relate to realistic movement behaviors - consolidated into Property 6
- **Integration Properties**: Requirements 6.1, 6.2, 6.3, 6.5, 6.6 all relate to overlay integration - consolidated into Property 8
- **Fallback Properties**: Requirements 1.6, 2.6, 3.6, 5.6, 7.2, 7.5, 7.6 all relate to fallback behavior - consolidated into Property 9

### Property 1: Complete 3D Implementation Replacement

*For any* blocking overlay mount operation, the system SHALL display the realistic cat gatekeeper without invoking Three.js rendering, the createCat3D function, or any 3D-related dependencies, ensuring complete replacement of the robotic 3D implementation.

**Validates: Requirements 1.1, 1.2**

### Property 2: Container Dimensions and Layout Preservation

*For any* cat container element and overlay configuration, the realistic cat SHALL occupy exactly 300x300 pixels, maintain the glow-ring at 180x20px positioned 16px below, and preserve all existing overlay layout relationships including responsive behavior.

**Validates: Requirements 1.3, 1.4, 6.4**

### Property 3: Asset Compatibility and Realistic Appearance

*For any* cat gatekeeper rendering, the system SHALL use web-standard formats (SVG, PNG, WebP) and display realistic cat features including anatomically correct proportions (head-to-body ratio 1:3), natural coloring, visible fur texture, and eyes occupying 8-12% of head area while avoiding cartoon characteristics.

**Validates: Requirements 1.5, 2.1, 2.2, 2.3**

### Property 4: Visual Quality and Scaling Standards

*For any* display resolution between 200x200 and 4K (3840x2160), the cat gatekeeper SHALL render with sharp detail maintaining minimum 150 DPI equivalent quality, scale proportionally while preserving aspect ratio and readability, and maintain visual clarity across all supported size ranges.

**Validates: Requirements 2.4, 2.5, 7.3**

### Property 5: Entry Animation Behavior

*For any* blocking overlay display event, the cat gatekeeper SHALL start at -300px left position, animate to center (x: 0) within 1.2-1.8 seconds using cubic-bezier(0.25, 0.46, 0.45, 0.94) easing, and complete the entry sequence with consistent timing across all browser implementations.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

### Property 6: Realistic Movement Behaviors

*For any* active blocking overlay period, the cat gatekeeper SHALL continuously execute randomized realistic behaviors including breathing (2-4px movement every 3-5s), tail swishing (5-15° rotation every 8-15s), position shifts (2-5px every 20-45s), blinking (0.1-0.3s duration every 4-8s), and ear/head movements (3-8° or 2-6° rotation every 10-30s), with all behaviors continuing even if individual animations fail.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7**

### Property 7: Performance Standards and Optimization

*For any* animation execution scenario, the cat gatekeeper SHALL maintain minimum 30 FPS performance (60 FPS for entry animation), consume less than 20% CPU on mid-range devices, use only CSS transforms and opacity for animations, and automatically reduce complexity when performance drops below 20 FPS for more than 2 seconds.

**Validates: Requirements 3.5, 5.1, 5.2, 5.5, 5.6**

### Property 8: Overlay Integration and Compatibility

*For any* overlay state and browser environment, the realistic cat SHALL render with proper z-index positioning behind interactive elements, use colors complementing the space theme (#1a1040 to #050410), not interfere with chatbot functionality or stars animation, and maintain all interactive element accessibility even during overlaps.

**Validates: Requirements 6.1, 6.2, 6.3, 6.5, 6.6**

### Property 9: Fallback and Error Handling

*For any* failure scenario including asset loading failures, animation unsupported browsers, performance degradation, or complete system failures, the cat gatekeeper SHALL implement appropriate fallback strategies: alternative assets, static display, reduced complexity, or text-based fallback ("🐱 Guardian Cat") while maintaining container dimensions and layout integrity.

**Validates: Requirements 1.6, 2.6, 3.6, 5.6, 7.2, 7.5, 7.6**

### Property 10: Resource Management and Cleanup

*For any* overlay mount/unmount cycle, the cat gatekeeper SHALL properly cleanup all requestAnimationFrame calls, setTimeout/setInterval timers, and event listeners upon unmount, and not increase memory usage by more than 10MB after 100 mount/unmount cycles.

**Validates: Requirements 5.3, 5.4**

### Property 11: Cross-Browser Consistency

*For any* supported browser environment (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+), the cat gatekeeper SHALL render with identical visual appearance and animation behavior, load within 2 seconds on connections ≥1Mbps, and provide consistent user experience across all platforms.

**Validates: Requirements 7.1, 7.4**

## Error Handling

### Asset Loading Failures

```typescript
class AssetErrorHandler {
  private fallbackStrategies = [
    'retry-with-delay',
    'use-alternative-sprite',
    'display-static-placeholder',
    'show-text-fallback'
  ]
  
  handleAssetFailure(error: AssetError): Promise<void> {
    // Implement progressive fallback strategy
  }
}
```

**Error Scenarios:**
- **Network Failures**: Retry with exponential backoff, fallback to cached assets
- **Corrupt Assets**: Validate asset integrity, use alternative sprite variants
- **Browser Incompatibility**: Feature detection, graceful degradation to static images
- **Memory Constraints**: Reduce animation complexity, disable non-essential behaviors

### Animation System Failures

```typescript
interface AnimationError {
  type: 'performance' | 'compatibility' | 'resource'
  behavior: string
  timestamp: number
  recovery: 'disable' | 'fallback' | 'restart'
}

class AnimationErrorRecovery {
  handlePerformanceDrop(fps: number): void {
    if (fps < 20) {
      this.reduceAnimationComplexity()
    }
  }
  
  handleCompatibilityIssue(feature: string): void {
    this.disableUnsupportedFeatures([feature])
  }
}
```

### Resource Management

- **Memory Leaks**: Automatic cleanup of animation loops, event listeners, and DOM references
- **CPU Overload**: Dynamic animation throttling based on performance metrics
- **Browser Crashes**: Graceful recovery with simplified animation modes

## Testing Strategy

### Unit Testing Approach

**Core Component Tests:**
- RealisticCat class instantiation and configuration
- Animation engine behavior registration and execution
- Sprite loading and fallback mechanisms
- Performance tracking and throttling logic

**Animation System Tests:**
- Individual behavior execution (breathing, tail swish, blinking)
- Animation timing and randomization
- CSS transform generation and application
- Cleanup and resource disposal

**Integration Tests:**
- Overlay component integration
- Asset pipeline compatibility
- Cross-browser rendering verification
- Performance benchmarking

### Property-Based Testing Configuration

**Library**: fast-check (already in project dependencies)
**Test Configuration**: Minimum 100 iterations per property test
**Tag Format**: `Feature: cat-gatekeeper-replacement, Property {number}: {property_text}`

**Property Test Implementation:**
1. **Property 1**: Generate random overlay mount scenarios, verify no Three.js calls
2. **Property 2**: Test container dimensions across various screen sizes
3. **Property 3**: Validate asset format handling with corrupted/missing files
4. **Property 4**: Verify realistic appearance metrics with generated cat configurations
5. **Property 5**: Test resolution scaling with random viewport dimensions
6. **Property 6**: Validate entry animation timing with various performance conditions
7. **Property 7**: Performance testing with simulated system loads
8. **Property 8**: Behavior execution testing with time-accelerated scenarios
9. **Property 9**: Resource management testing with repeated mount/unmount cycles
10. **Property 10**: Integration testing with various overlay states
11. **Property 11**: Cross-browser compatibility with feature detection mocking

### Performance Testing

**Metrics Collection:**
- Frame rate monitoring during animations
- CPU usage measurement via Performance API
- Memory usage tracking with heap snapshots
- Animation smoothness analysis

**Load Testing:**
- Multiple overlay instances
- Extended animation periods (24+ hours)
- Resource-constrained environments
- Concurrent browser tab scenarios

### Visual Regression Testing

**Snapshot Testing:**
- Static cat appearance across browsers
- Animation keyframe verification
- Responsive design validation
- Theme integration consistency

**Manual Testing Checklist:**
- Realistic appearance validation
- Animation smoothness assessment
- Cross-browser visual consistency
- Accessibility compliance verification