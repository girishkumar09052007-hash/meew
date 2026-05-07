import type { BlockConfig } from './types'
import { createCat3D } from './cat3d'

const HOST_ID = 'social-detox-host'

let intervalId: ReturnType<typeof setInterval> | null = null
let cleanupCat: (() => void) | null = null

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

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildOverlayHTML(config: BlockConfig): string {
  const { entry, settings } = config
  const timerSection =
    settings.cooldownSeconds > 0
      ? `<p class="timer">Redirecting in <span id="sd-countdown">${settings.cooldownSeconds}</span>s</p>`
      : ''

  return `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; margin: 0; padding: 0; }

      .overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        background: radial-gradient(ellipse at 50% 40%, #1a1040 0%, #0a0820 60%, #050410 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: system-ui, sans-serif;
        text-align: center;
        padding: 24px;
        overflow: hidden;
      }

      /* Stars */
      .stars {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
      }
      .star {
        position: absolute;
        background: white;
        border-radius: 50%;
        animation: twinkle ease-in-out infinite;
      }
      @keyframes twinkle {
        0%, 100% { opacity: 0.2; transform: scale(1); }
        50%       { opacity: 1;   transform: scale(1.4); }
      }

      /* 3D cat container */
      #cat-container {
        width: 300px;
        height: 300px;
        position: relative;
        filter: drop-shadow(0 0 30px rgba(100, 150, 255, 0.35));
      }

      /* Glow ring under cat */
      .glow-ring {
        width: 200px;
        height: 24px;
        background: radial-gradient(ellipse, rgba(80,120,255,0.35), transparent 70%);
        border-radius: 50%;
        margin-top: -20px;
        animation: glowPulse 2.5s ease-in-out infinite;
      }
      @keyframes glowPulse {
        0%, 100% { opacity: 0.7; transform: scaleX(1); }
        50%       { opacity: 0.3; transform: scaleX(0.75); }
      }

      .title {
        font-size: 2rem;
        font-weight: 900;
        color: #fff;
        margin: 12px 0 4px;
        text-shadow: 0 0 24px rgba(120,100,255,0.9), 0 2px 4px rgba(0,0,0,0.5);
        letter-spacing: 2px;
      }
      .site-name {
        font-size: 1.1rem;
        color: #9988ff;
        font-weight: 700;
        margin-bottom: 6px;
        text-shadow: 0 0 12px rgba(150,120,255,0.6);
      }
      .message {
        font-size: 0.95rem;
        color: rgba(200,200,230,0.75);
        max-width: 340px;
        line-height: 1.5;
      }
      .timer {
        font-size: 1rem;
        font-weight: bold;
        color: #ff6090;
        margin-top: 6px;
        text-shadow: 0 0 10px rgba(255,80,120,0.5);
      }
      .go-back-btn {
        margin-top: 20px;
        padding: 13px 36px;
        font-size: 1rem;
        font-weight: 700;
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        color: #fff;
        border: none;
        border-radius: 50px;
        cursor: pointer;
        box-shadow: 0 4px 24px rgba(120,60,255,0.55);
        transition: transform 0.15s, box-shadow 0.15s;
        letter-spacing: 0.5px;
      }
      .go-back-btn:hover {
        transform: translateY(-3px) scale(1.05);
        box-shadow: 0 8px 32px rgba(120,60,255,0.75);
      }
    </style>

    <!-- Starfield -->
    <div class="stars">
      ${Array.from({length: 60}, (_, i) => {
        const size = 1 + Math.random() * 2
        return `<div class="star" style="
          left:${Math.random()*100}%;
          top:${Math.random()*100}%;
          width:${size}px;
          height:${size}px;
          animation-duration:${2 + Math.random()*3}s;
          animation-delay:${Math.random()*3}s;
        "></div>`
      }).join('')}
    </div>

    <div class="overlay">
      <div id="cat-container"></div>
      <div class="glow-ring"></div>
      <div class="title">🐱 Focus Mode</div>
      <div class="site-name">${escapeHtml(entry.label)} is blocked</div>
      <p class="message">${escapeHtml(settings.motivationalMessage)}</p>
      ${timerSection}
      <button class="go-back-btn" id="sd-go-back">← Go Back</button>
    </div>
  `
}

export function mountOverlay(config: BlockConfig): void {
  if (document.getElementById(HOST_ID)) return

  const host = document.createElement('div')
  host.id = HOST_ID

  // Use open shadow so Three.js canvas can be appended
  const shadow = host.attachShadow({ mode: 'open' })
  shadow.innerHTML = buildOverlayHTML(config)

  document.body.appendChild(host)
  document.body.style.overflow = 'hidden'

  // Wire up Go Back button
  const goBackBtn = shadow.getElementById('sd-go-back')
  if (goBackBtn) {
    goBackBtn.addEventListener('click', () => history.back())
  }

  // Mount 3D cat into the container
  const catContainer = shadow.getElementById('cat-container')
  if (catContainer) {
    // Small delay to ensure DOM is ready
    setTimeout(() => {
      cleanupCat = createCat3D(catContainer)
    }, 50)
  }

  // Cooldown timer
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

export function unmountOverlay(): void {
  if (cleanupCat) {
    cleanupCat()
    cleanupCat = null
  }

  const host = document.getElementById(HOST_ID)
  if (host) host.remove()

  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
  }

  document.body.style.overflow = ''
}

// Kept for backward compatibility
export function runAnimationLoop(): number { return 0 }
