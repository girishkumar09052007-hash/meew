/**
 * Access timer banner — shown at the top of the page when the cat
 * grants temporary access. Counts down and re-mounts the overlay when done.
 */

const BANNER_ID = 'social-detox-timer-banner'

let bannerInterval: ReturnType<typeof setInterval> | null = null

/**
 * Shows a floating countdown banner at the top of the page.
 * When the timer reaches 0, calls onExpire() to re-block the page.
 */
export function showAccessBanner(minutes: number, siteName: string, onExpire: () => void): void {
  removeBanner()

  let remaining = minutes * 60  // convert to seconds

  const banner = document.createElement('div')
  banner.id = BANNER_ID
  banner.style.cssText = `
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    z-index: 2147483646 !important;
    background: linear-gradient(135deg, #7c3aed, #4f46e5) !important;
    color: white !important;
    font-family: system-ui, sans-serif !important;
    font-size: 14px !important;
    padding: 0 !important;
    margin: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    box-shadow: 0 2px 20px rgba(120,60,255,0.5) !important;
    height: 44px !important;
  `

  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;padding:0 16px;flex:1">
      <span style="font-size:1.1rem">🐱</span>
      <span style="font-weight:600">Temporary access to <strong>${escapeHtml(siteName)}</strong></span>
    </div>
    <div style="display:flex;align-items:center;gap:12px;padding:0 16px">
      <div id="sd-banner-timer" style="
        font-size:1.1rem;font-weight:900;
        background:rgba(255,255,255,0.2);
        padding:4px 12px;border-radius:20px;
        min-width:64px;text-align:center;
        font-variant-numeric:tabular-nums;
      ">${formatTime(remaining)}</div>
      <button id="sd-banner-close" style="
        background:rgba(255,255,255,0.15);
        border:1px solid rgba(255,255,255,0.3);
        color:white;padding:4px 12px;border-radius:8px;
        cursor:pointer;font-size:12px;font-weight:600;
        transition:background 0.15s;
      ">End Session</button>
    </div>
  `

  document.body.appendChild(banner)

  // Push page content down so banner doesn't overlap
  document.body.style.marginTop = '44px'

  // Close button ends session early
  banner.querySelector('#sd-banner-close')?.addEventListener('click', () => {
    removeBanner()
    onExpire()
  })

  // Countdown
  const timerEl = banner.querySelector('#sd-banner-timer') as HTMLElement
  bannerInterval = setInterval(() => {
    remaining -= 1
    if (timerEl) timerEl.textContent = formatTime(remaining)

    // Flash red in last 30 seconds
    if (remaining <= 30 && timerEl) {
      timerEl.style.background = remaining % 2 === 0
        ? 'rgba(255,80,80,0.5)'
        : 'rgba(255,80,80,0.3)'
    }

    if (remaining <= 0) {
      removeBanner()
      onExpire()
    }
  }, 1000)
}

export function removeBanner(): void {
  if (bannerInterval !== null) {
    clearInterval(bannerInterval)
    bannerInterval = null
  }
  const banner = document.getElementById(BANNER_ID)
  if (banner) banner.remove()

  // Restore page margin
  document.body.style.marginTop = ''
}

function formatTime(seconds: number): string {
  const m = Math.floor(Math.max(0, seconds) / 60)
  const s = Math.max(0, seconds) % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
