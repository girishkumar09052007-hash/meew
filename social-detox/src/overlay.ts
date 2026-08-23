import type { BlockConfig } from './types'
import { evaluateReason, getGoBackMessage, getInitialMessage, shouldAskIntention } from './chatbot'
import { showAccessBanner, removeBanner } from './timer-banner'

const HOST_ID = 'social-detox-host'

let intervalId: ReturnType<typeof setInterval> | null = null
let allowTimer: ReturnType<typeof setTimeout> | null = null

export function startCooldownTimer(
  seconds: number,
  onExpire: () => void,
  renderCallback: (remaining: number) => void
): ReturnType<typeof setInterval> {
  let remaining = seconds
  const id = setInterval(() => {
    remaining -= 1
    renderCallback(remaining)
    if (remaining <= 0) { clearInterval(id); onExpire() }
  }, 1000)
  return id
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

function buildStrictBlockOverlayHTML(message: string): string {
  return `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; margin: 0; padding: 0; }

      .strict-overlay {
        position: fixed; inset: 0; z-index: 2147483647;
        background: #000;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-family: system-ui, sans-serif; text-align: center;
        padding: 24px;
      }
      
      .content {
        max-width: 600px;
      }

      .icon {
        font-size: 8rem;
        margin-bottom: 30px;
        animation: pulse 2s ease-in-out infinite;
      }
      
      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.1); opacity: 0.8; }
      }

      .message {
        font-size: 2rem;
        font-weight: 900;
        color: #ef4444;
        text-shadow: 0 0 20px rgba(239, 68, 68, 0.5);
        margin-bottom: 20px;
        line-height: 1.4;
      }
      
      .submessage {
        font-size: 1.2rem;
        color: #9ca3af;
        margin-bottom: 30px;
      }
      
      .countdown {
        font-size: 1rem;
        color: #6b7280;
        font-weight: 600;
      }
      
      @media (max-width: 768px) {
        .icon {
          font-size: 5rem;
        }
        .message {
          font-size: 1.5rem;
        }
        .submessage {
          font-size: 1rem;
        }
      }
    </style>

    <div class="strict-overlay">
      <div class="content">
        <div class="icon">🚫</div>
        <div class="message">${escapeHtml(message)}</div>
        <div class="submessage">This page will close automatically.</div>
        <div class="countdown">Closing in <span id="countdown">3</span> seconds...</div>
      </div>
    </div>
  `
}

function buildAngryOverlayHTML(message: string): string {
  return `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; margin: 0; padding: 0; }

      .angry-overlay {
        position: fixed; inset: 0; z-index: 2147483647;
        background-image: url('https://i.pinimg.com/originals/46/6d/47/466d47dec9a2aefb915df2ee21405abc.jpg');
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-family: system-ui, sans-serif; text-align: center;
        padding: 24px;
      }
      
      /* Dark overlay to make text readable */
      .angry-overlay::before {
        content: '';
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.6);
        z-index: 1;
      }
      
      .content {
        position: relative;
        z-index: 2;
        max-width: 600px;
      }

      .message {
        font-size: 2.5rem;
        font-weight: 900;
        color: #fff;
        text-shadow: 0 4px 20px rgba(0, 0, 0, 0.8), 0 0 40px rgba(255, 0, 0, 0.5);
        margin-bottom: 40px;
        line-height: 1.3;
        animation: shake 0.5s ease-in-out;
      }
      
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
        20%, 40%, 60%, 80% { transform: translateX(10px); }
      }

      .go-home-btn {
        padding: 18px 48px;
        font-size: 1.2rem;
        font-weight: 700;
        background: linear-gradient(135deg, #dc2626, #991b1b);
        color: #fff;
        border: 3px solid #fff;
        border-radius: 50px;
        cursor: pointer;
        box-shadow: 0 8px 30px rgba(220, 38, 38, 0.6);
        transition: all 0.2s;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
      
      .go-home-btn:hover {
        transform: translateY(-4px) scale(1.05);
        box-shadow: 0 12px 40px rgba(220, 38, 38, 0.8);
        background: linear-gradient(135deg, #991b1b, #7f1d1d);
      }
      
      .go-home-btn:active {
        transform: translateY(-2px) scale(1.02);
      }
      
      @media (max-width: 768px) {
        .message {
          font-size: 1.8rem;
          margin-bottom: 30px;
        }
        .go-home-btn {
          padding: 14px 36px;
          font-size: 1rem;
        }
      }
    </style>

    <div class="angry-overlay">
      <div class="content">
        <div class="message">${escapeHtml(message)}</div>
        <button class="go-home-btn" id="sd-go-home">🏠 Go to Main Page</button>
      </div>
    </div>
  `
}

function buildOverlayHTML(config: BlockConfig): string {
  const { entry, settings } = config
  const timerSection = settings.cooldownSeconds > 0
    ? `<p class="timer">Redirecting in <span id="sd-countdown">${settings.cooldownSeconds}</span>s</p>`
    : ''

  const stars = Array.from({length: 50}, (_, i) => {
    const size = 1 + Math.random() * 2
    return `<div class="star" style="left:${Math.random()*100}%;top:${Math.random()*100}%;width:${size}px;height:${size}px;animation-duration:${2+Math.random()*3}s;animation-delay:${Math.random()*3}s;"></div>`
  }).join('')

  // Get site-specific message and determine if we should show chat input
  const initialMessage = getInitialMessage(entry.hostname)
  const showChatInput = shouldAskIntention(entry.hostname)
  const chatInputDisplay = showChatInput ? 'flex' : 'none'

  return `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; margin: 0; padding: 0; }

      .overlay {
        position: fixed; inset: 0; z-index: 2147483647;
        background: radial-gradient(ellipse at 50% 40%, #1a1040 0%, #0a0820 60%, #050410 100%);
        display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
        font-family: system-ui, sans-serif; text-align: center;
        padding: 16px 24px 24px; overflow-y: auto;
      }
      .stars { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
      .star { position: absolute; background: white; border-radius: 50%; animation: twinkle ease-in-out infinite; }
      @keyframes twinkle { 0%,100%{opacity:.2;transform:scale(1)} 50%{opacity:1;transform:scale(1.4)} }

      #cat-container { width:300px; height:300px; position:relative; filter:drop-shadow(0 0 30px rgba(100,150,255,.35)); }
      .glow-ring { width:180px; height:20px; background:radial-gradient(ellipse,rgba(80,120,255,.35),transparent 70%); border-radius:50%; margin-top:-16px; animation:glowPulse 2.5s ease-in-out infinite; }
      @keyframes glowPulse { 0%,100%{opacity:.7;transform:scaleX(1)} 50%{opacity:.3;transform:scaleX(.75)} }

      .title { font-size:1.8rem; font-weight:900; color:#fff; margin:10px 0 4px; text-shadow:0 0 24px rgba(120,100,255,.9); letter-spacing:2px; }
      .site-name { font-size:1rem; color:#9988ff; font-weight:700; margin-bottom:4px; }
      .timer { font-size:.95rem; font-weight:bold; color:#ff6090; margin-top:4px; }

      /* ── Chatbot ── */
      .chat-box {
        width: 100%; max-width: 380px;
        background: rgba(255,255,255,0.07);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 16px;
        padding: 16px;
        margin-top: 14px;
        text-align: left;
      }
      #sd-chat-messages {
        max-height: 220px;
        overflow-y: auto;
        margin-bottom: 10px;
        scroll-behavior: smooth;
      }
      #sd-chat-messages::-webkit-scrollbar { width: 4px; }
      #sd-chat-messages::-webkit-scrollbar-track { background: transparent; }
      #sd-chat-messages::-webkit-scrollbar-thumb { background: rgba(150,100,255,0.4); border-radius: 2px; }
      .chat-bubble {
        display: flex; gap: 10px; align-items: flex-start; margin-bottom: 12px;
      }
      .chat-avatar {
        font-size: 1.4rem; flex-shrink: 0; margin-top: 2px;
      }
      .chat-text {
        background: rgba(120,80,255,0.2);
        border: 1px solid rgba(150,100,255,0.3);
        border-radius: 12px 12px 12px 4px;
        padding: 10px 14px;
        font-size: 0.88rem;
        color: rgba(230,225,255,0.95);
        line-height: 1.5;
        flex: 1;
      }
      .chat-text.user-msg {
        background: rgba(60,180,120,0.15);
        border-color: rgba(80,200,140,0.25);
        border-radius: 12px 12px 4px 12px;
        color: rgba(200,240,220,0.95);
      }
      .chat-text.allow-msg {
        background: rgba(40,180,80,0.2);
        border-color: rgba(60,200,100,0.35);
        color: rgba(180,255,200,0.95);
      }
      .chat-text.block-msg {
        background: rgba(200,80,80,0.15);
        border-color: rgba(220,100,100,0.25);
        color: rgba(255,200,200,0.95);
      }

      .chat-input-row {
        display: ${chatInputDisplay}; gap: 8px; margin-top: 4px;
      }
      .chat-input {
        flex: 1; padding: 9px 12px;
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.15);
        border-radius: 10px;
        color: #fff; font-size: 0.88rem; outline: none;
        transition: border-color 0.15s;
      }
      .chat-input::placeholder { color: rgba(200,200,220,0.4); }
      .chat-input:focus { border-color: rgba(150,100,255,0.6); }
      .chat-send-btn {
        padding: 9px 16px;
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        color: #fff; border: none; border-radius: 10px;
        font-size: 0.88rem; font-weight: 700; cursor: pointer;
        transition: opacity 0.15s;
      }
      .chat-send-btn:hover { opacity: 0.85; }

      /* Action buttons */
      .btn-row { display: flex; gap: 10px; margin-top: 14px; flex-wrap: wrap; justify-content: center; }
      .go-back-btn {
        padding: 11px 28px; font-size: 0.95rem; font-weight: 700;
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        color: #fff; border: none; border-radius: 50px; cursor: pointer;
        box-shadow: 0 4px 20px rgba(120,60,255,.5);
        transition: transform 0.15s, box-shadow 0.15s;
      }
      .go-back-btn:hover { transform: translateY(-2px) scale(1.04); box-shadow: 0 8px 28px rgba(120,60,255,.7); }
      .allow-btn {
        padding: 11px 28px; font-size: 0.95rem; font-weight: 700;
        background: linear-gradient(135deg, #059669, #10b981);
        color: #fff; border: none; border-radius: 50px; cursor: pointer;
        box-shadow: 0 4px 20px rgba(16,185,129,.4);
        transition: transform 0.15s;
        display: none;
      }
      .allow-btn:hover { transform: translateY(-2px) scale(1.04); }

      .allow-timer {
        font-size: 0.8rem; color: rgba(100,220,150,0.8);
        margin-top: 6px; display: none;
      }
    </style>

    <div class="stars">${stars}</div>

    <div class="overlay">
      <div id="cat-container"></div>
      <div class="glow-ring"></div>
      <div class="title">🐱 Focus Mode</div>
      <div class="site-name">${escapeHtml(entry.label)} is blocked</div>
      ${timerSection}

      <!-- Chatbot -->
      <div class="chat-box" id="sd-chat-box">
        <div id="sd-chat-messages">
          <div class="chat-bubble">
            <span class="chat-avatar">🐱</span>
            <div class="chat-text" id="sd-cat-msg">${escapeHtml(initialMessage)}</div>
          </div>
        </div>
        <div class="chat-input-row" id="sd-input-row">
          <input class="chat-input" id="sd-reason-input" type="text" placeholder="Type your reason..." maxlength="200" />
          <button class="chat-send-btn" id="sd-send-btn">Send</button>
        </div>
      </div>

      <div class="allow-timer" id="sd-allow-timer"></div>

      <div class="btn-row">
        <button class="go-back-btn" id="sd-go-back">← Go Back</button>
        <button class="allow-btn" id="sd-allow-btn">✓ Enter Site</button>
      </div>
    </div>
  `
}

export function mountOverlay(config: BlockConfig): void {
  if (document.getElementById(HOST_ID)) return

  // FIRST: Aggressively stop all YouTube videos BEFORE creating overlay
  stopYouTubeVideos()

  const host = document.createElement('div')
  host.id = HOST_ID
  const shadow = host.attachShadow({ mode: 'open' })
  
  // Check overlay type
  const isAdultBlock = config.entry.id === 'adult-blocklist'
  const isAngryMode = config.entry.id === 'entertainment-detection' || 
                      config.entry.id === 'lie-detection' ||
                      config.entry.id === 'shorts-detection'
  
  if (isAdultBlock) {
    // Use ultra-strict overlay for adult content - NO BYPASS
    shadow.innerHTML = buildStrictBlockOverlayHTML(config.settings.motivationalMessage || '🚫 Adult content blocked')
    
    document.body.appendChild(host)
    document.body.style.overflow = 'hidden'
    
    // Start countdown
    let countdown = 3
    const countdownEl = shadow.getElementById('countdown')
    const countdownInterval = setInterval(() => {
      countdown--
      if (countdownEl) {
        countdownEl.textContent = String(countdown)
      }
      if (countdown <= 0) {
        clearInterval(countdownInterval)
      }
    }, 1000)
    
  } else if (isAngryMode) {
    // Use simple angry overlay with full-screen image
    shadow.innerHTML = buildAngryOverlayHTML(config.settings.motivationalMessage || '🐱😾 You lied to me!')
    
    document.body.appendChild(host)
    document.body.style.overflow = 'hidden'
    
    // Setup "Go to Main Page" button
    const goHomeBtn = shadow.getElementById('sd-go-home')
    if (goHomeBtn) {
      goHomeBtn.addEventListener('click', () => {
        window.location.href = 'https://www.youtube.com'
      })
    }
  } else {
    // Use normal overlay with chatbot
    shadow.innerHTML = buildOverlayHTML(config)
    
    document.body.appendChild(host)
    document.body.style.overflow = 'hidden'
    
    // Setup normal overlay (cat image, chatbot, etc.)
    setupNormalOverlay(shadow, config)
  }

  // Mute all media on the page
  muteAllMedia(true)
  
  // Keep stopping videos periodically in case YouTube tries to restart them
  const stopInterval = setInterval(() => {
    stopYouTubeVideos()
  }, 500)
  
  // Store interval ID so we can clear it later
  ;(host as any)._stopInterval = stopInterval
}

/**
 * Sets up the normal overlay with chatbot, cat animation, and buttons
 */
function setupNormalOverlay(shadow: ShadowRoot, config: BlockConfig): void {
  // Animated cat GIF
  const catContainer = shadow.getElementById('cat-container')
  if (catContainer) {
    const catImg = document.createElement('img')
    catImg.src = chrome.runtime.getURL('icons/cat-animated.gif')
    catImg.alt = 'Cute cat'
    catImg.style.cssText = 'width: 100%; height: 100%; object-fit: contain; border-radius: 50%;'
    catContainer.appendChild(catImg)
  }

  // Go back button
  shadow.getElementById('sd-go-back')?.addEventListener('click', () => {
    history.back()
  })

  // Allow button (hidden until chatbot grants access — wired inside chatbot handler)
  const allowBtn = shadow.getElementById('sd-allow-btn') as HTMLButtonElement

  // ── Chatbot logic ──────────────────────────────────────────────────────
  const messagesEl = shadow.getElementById('sd-chat-messages')!
  const inputEl = shadow.getElementById('sd-reason-input') as HTMLInputElement
  const sendBtn = shadow.getElementById('sd-send-btn') as HTMLButtonElement
  const inputRow = shadow.getElementById('sd-input-row')!
  const allowTimerEl = shadow.getElementById('sd-allow-timer')!
  let chatRound = 0

  // Check if this is an entertainment-only site
  const isEntertainmentOnly = !shouldAskIntention(config.entry.hostname)

  function addMessage(text: string, type: 'cat' | 'user' | 'allow' | 'block'): void {
    const bubble = document.createElement('div')
    bubble.className = 'chat-bubble'
    const msgClass = type === 'allow' ? 'allow-msg' : type === 'block' ? 'block-msg' : type === 'user' ? 'user-msg' : ''
    bubble.innerHTML = `
      ${type === 'cat' || type === 'allow' || type === 'block' ? '<span class="chat-avatar">🐱</span>' : '<span class="chat-avatar">👤</span>'}
      <div class="chat-text ${msgClass}">${escapeHtml(text)}</div>
    `
    messagesEl.appendChild(bubble)
    messagesEl.scrollTop = messagesEl.scrollHeight
  }

  function handleSend(): void {
    const reason = inputEl.value.trim()
    if (!reason) return

    // Show user message
    addMessage(reason, 'user')
    inputEl.value = ''
    sendBtn.disabled = true

    chatRound++

    // Evaluate with AI (async)
    setTimeout(async () => {
      try {
        const response = await evaluateReason(reason, config.entry.label)

        if (response.decision === 'thinking') {
          addMessage(response.message, 'cat')
          sendBtn.disabled = false
          inputEl.focus()
          return
        }

        if (response.decision === 'allow') {
          addMessage(response.message, 'allow')
          inputRow.style.display = 'none'

          // Show allow button
          allowBtn.style.display = 'inline-flex'
          const minutes = response.allowMinutes ?? 5
          allowTimerEl.style.display = 'block'
          allowTimerEl.textContent = `⏱ A ${minutes}-min countdown will appear at the top of the page`

          // Capture values in closure scope
          const siteLabel = config.entry.label
          const savedConfig = config

          // Wire allow button to show banner and unmount overlay
          allowBtn.onclick = () => {
            unmountOverlay()
            // Show countdown banner — when it expires, re-block
            showAccessBanner(minutes, siteLabel, () => {
              if (document.body) {
                mountOverlay(savedConfig)
              }
            })
          }

        } else {
          // Block — show response and keep input open for more conversation
          addMessage(response.message, 'block')
          sendBtn.disabled = false
          inputEl.focus()
        }
      } catch (error) {
        console.error('Chat error:', error)
        addMessage('Oops, something went wrong! 🐱 Try again?', 'cat')
        sendBtn.disabled = false
        inputEl.focus()
      }
    }, 600) // small delay to feel natural
  }

  // Only set up chat input handlers for mixed-purpose sites
  if (!isEntertainmentOnly) {
    sendBtn.addEventListener('click', handleSend)
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSend()
    })

    // Focus input
    setTimeout(() => inputEl.focus(), 300)
  }

  // Cooldown timer
  if (config.settings.cooldownSeconds > 0) {
    const countdownEl = shadow.getElementById('sd-countdown')
    intervalId = startCooldownTimer(
      config.settings.cooldownSeconds,
      () => unmountOverlay(),
      (remaining) => { if (countdownEl) countdownEl.textContent = String(remaining) }
    )
  }
}

export function unmountOverlay(): void {
  if (allowTimer) { clearTimeout(allowTimer); allowTimer = null }
  removeBanner()

  const host = document.getElementById(HOST_ID)
  if (host) {
    // Clear the stop interval
    const stopInterval = (host as any)._stopInterval
    if (stopInterval) {
      clearInterval(stopInterval)
    }
    host.remove()
  }

  if (intervalId !== null) { clearInterval(intervalId); intervalId = null }

  // Restore media and page scroll
  muteAllMedia(false)
  document.body.style.overflow = ''
}

/**
 * Aggressively stops all YouTube videos by pausing and muting them.
 * This is called repeatedly to prevent YouTube from restarting playback.
 */
function stopYouTubeVideos(): void {
  try {
    // Find all video elements
    const videos = document.querySelectorAll<HTMLVideoElement>('video')
    videos.forEach(video => {
      if (!video.paused) {
        video.pause()
      }
      video.muted = true
      video.volume = 0
      // Remove controls to prevent user from playing
      video.removeAttribute('controls')
    })
  } catch {
    // Ignore errors
  }
}

/**
 * Mutes or unmutes all audio/video elements on the page.
 * Also pauses video when muting so the page is truly silent.
 * Enhanced for YouTube to catch all video players including Shorts.
 */
function muteAllMedia(mute: boolean): void {
  try {
    // Standard HTML5 media elements
    const mediaEls = document.querySelectorAll<HTMLMediaElement>('audio, video, iframe')
    mediaEls.forEach(el => {
      if (el instanceof HTMLMediaElement) {
        el.muted = mute
        if (mute) {
          el.pause()
        }
      } else if (el instanceof HTMLIFrameElement) {
        // For YouTube iframes, post a message to pause
        try {
          el.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: mute ? 'pauseVideo' : 'playVideo', args: [] }),
            '*'
          )
        } catch {
          // Cross-origin iframe — can't control it directly
        }
      }
    })
    
    // YouTube-specific: Find the main video player
    // YouTube uses a <video> element inside various containers
    const youtubeVideoSelectors = [
      'video.html5-main-video',  // Regular YouTube player
      'video.video-stream',       // Alternative selector
      '#movie_player video',      // Inside movie player
      '.html5-video-player video', // Inside HTML5 player
      'ytd-player video',         // Inside ytd-player component
      '#shorts-player video',     // Shorts player
      'ytd-reel-video-renderer video' // Shorts reel renderer
    ]
    
    youtubeVideoSelectors.forEach(selector => {
      const videos = document.querySelectorAll<HTMLVideoElement>(selector)
      videos.forEach(video => {
        video.muted = mute
        if (mute) {
          video.pause()
          // Also set volume to 0 as extra precaution
          video.volume = 0
        } else {
          video.volume = 1
        }
      })
    })
    
    // YouTube API: Try to pause using the player API if available
    if (mute && (window as any).YT && (window as any).YT.Player) {
      try {
        const players = document.querySelectorAll('[id*="player"]')
        players.forEach(playerEl => {
          const player = (window as any).YT.get(playerEl.id)
          if (player && typeof player.pauseVideo === 'function') {
            player.pauseVideo()
            player.mute()
          }
        })
      } catch {
        // Ignore errors
      }
    }
    
  } catch {
    // Ignore any errors — media muting is best-effort
  }
}

export function runAnimationLoop(): number { return 0 }
