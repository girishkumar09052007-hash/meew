import type { BlockConfig } from './types'
import { sprites } from './assets/sprites'

const HOST_ID = 'social-detox-host'

let animationId: number | null = null
let intervalId: ReturnType<typeof setInterval> | null = null

/**
 * Runs a sprite animation loop using requestAnimationFrame.
 * Returns the animation ID (can be passed to cancelAnimationFrame).
 *
 * Loop invariant: 0 ≤ currentFrame < frameCount at all times.
 */
export function runAnimationLoop(
  spriteSheet: HTMLImageElement,
  frameCount: number,
  frameDuration: number,
  canvas: HTMLCanvasElement
): number {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not get 2D context from canvas')

  const frameWidth = spriteSheet.naturalWidth / frameCount
  const frameHeight = spriteSheet.naturalHeight

  let currentFrame = 0
  let lastFrameTime = 0
  let id = 0

  function tick(timestamp: number): void {
    const elapsed = timestamp - lastFrameTime

    if (elapsed >= frameDuration) {
      ctx!.clearRect(0, 0, canvas.width, canvas.height)
      ctx!.drawImage(
        spriteSheet,
        currentFrame * frameWidth,
        0,
        frameWidth,
        frameHeight,
        0,
        0,
        canvas.width,
        canvas.height
      )
      currentFrame = (currentFrame + 1) % frameCount
      lastFrameTime = timestamp
    }

    id = requestAnimationFrame(tick)
  }

  id = requestAnimationFrame(tick)
  return id
}

/**
 * Starts a countdown timer.
 * Calls renderCallback each second with the remaining time.
 * Calls onExpire exactly once when remaining reaches 0, then clears the interval.
 */
export function startCooldownTimer(
  seconds: number,
  onExpire: () => void,
  renderCallback: (remaining: number) => void
): ReturnType<typeof setInterval> {
  let remaining = seconds

  const id = setInterval(() => {
    remaining -= 1
    renderCallback(remaining)

    if (remaining <= 0) {
      clearInterval(id)
      onExpire()
    }
  }, 1000)

  return id
}

/**
 * Builds the inner HTML for the overlay shadow DOM.
 */
function buildOverlayHTML(config: BlockConfig): string {
  const { entry, settings } = config
  const timerSection =
    settings.cooldownSeconds > 0
      ? `<p class="timer">Redirecting in <span id="sd-countdown">${settings.cooldownSeconds}</span>s</p>`
      : ''

  return `
    <style>
      :host {
        all: initial;
      }
      .overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        background: rgba(255, 255, 255, 0.97);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: system-ui, sans-serif;
        text-align: center;
        padding: 24px;
        box-sizing: border-box;
      }
      canvas {
        width: 200px;
        height: 200px;
        image-rendering: pixelated;
      }
      h1 {
        font-size: 1.5rem;
        margin: 16px 0 8px;
        color: #1a1a1a;
      }
      p {
        color: #555;
        margin: 4px 0;
      }
      .timer {
        font-size: 1.1rem;
        font-weight: bold;
        color: #e05;
      }
      button {
        margin-top: 20px;
        padding: 10px 24px;
        font-size: 1rem;
        background: #4f46e5;
        color: #fff;
        border: none;
        border-radius: 8px;
        cursor: pointer;
      }
      button:hover {
        background: #4338ca;
      }
    </style>
    <div class="overlay">
      <canvas id="sd-canvas" width="200" height="200"></canvas>
      <h1>Blocked: ${escapeHtml(entry.label)}</h1>
      <p>${escapeHtml(settings.motivationalMessage)}</p>
      ${timerSection}
      <button id="sd-go-back">Go Back</button>
    </div>
  `
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Mounts the cat overlay onto the page.
 * Idempotent — calling multiple times results in exactly one overlay.
 */
export function mountOverlay(config: BlockConfig): void {
  // Idempotent guard
  if (document.getElementById(HOST_ID)) return

  const host = document.createElement('div')
  host.id = HOST_ID

  const shadow = host.attachShadow({ mode: 'closed' })
  shadow.innerHTML = buildOverlayHTML(config)

  document.body.appendChild(host)
  document.body.style.overflow = 'hidden'

  // Wire up "Go Back" button
  const goBackBtn = shadow.getElementById('sd-go-back')
  if (goBackBtn) {
    goBackBtn.addEventListener('click', () => {
      history.back()
    })
  }

  // Start animation with bundled base64 sprite sheet
  const canvas = shadow.getElementById('sd-canvas') as HTMLCanvasElement | null
  if (canvas) {
    const spriteData = sprites[config.settings.catVariant] ?? sprites['tabby']!
    const img = new Image()
    img.onload = () => {
      animationId = runAnimationLoop(img, spriteData!.frameCount, spriteData!.frameDuration, canvas)
    }
    img.src = spriteData!.dataUri
  }

  // Start cooldown timer if configured
  if (config.settings.cooldownSeconds > 0) {
    const countdownEl = shadow.getElementById('sd-countdown')
    intervalId = startCooldownTimer(
      config.settings.cooldownSeconds,
      () => unmountOverlay(),
      (remaining) => {
        if (countdownEl) countdownEl.textContent = String(remaining)
      }
    )
  }
}

/**
 * Unmounts the cat overlay.
 * Idempotent — safe to call when no overlay is mounted.
 */
export function unmountOverlay(): void {
  const host = document.getElementById(HOST_ID)
  if (host) {
    host.remove()
  }

  if (animationId !== null) {
    cancelAnimationFrame(animationId)
    animationId = null
  }

  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
  }

  document.body.style.overflow = ''
}
