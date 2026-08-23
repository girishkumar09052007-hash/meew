import browser from 'webextension-polyfill'
import { mountOverlay, unmountOverlay } from './overlay'
import { getAll, getSchedule, recordBlockEvent } from './storage'
import { isBlocked, extractHostname, hostnameMatches } from './utils'
import { isBlockingActiveNow } from './scheduler'
import { isAdultSite } from './adult-blocklist'
import type { ExtensionMessage, BlockEntry, Settings } from './types'
import { DEFAULT_SETTINGS } from './types'
import { checkIfLying, isEntertainmentContent } from './chatbot'

/**
 * Check if the current page should be blocked and mount the overlay if so.
 * Checks both the user's custom blocklist and the built-in adult blocklist.
 */
async function checkAndBlock(): Promise<void> {
  const url = window.location.href
  if (!url.startsWith('http://') && !url.startsWith('https://')) return

  const [{ blockList, settings }, schedule] = await Promise.all([
    getAll(),
    getSchedule()
  ])

  if (!settings.enabled) return
  if (!isBlockingActiveNow(schedule)) return

  const hostname = extractHostname(url)
  if (!hostname) return

  // ── Check built-in adult blocklist first ──────────────────────────────
  if (settings.blockAdultContent !== false && isAdultSite(hostname)) {
    await recordBlockEvent(hostname)
    if (!document.body) {
      await new Promise<void>((resolve) => {
        document.addEventListener('DOMContentLoaded', () => resolve(), { once: true })
      })
    }
    // Create a synthetic block entry for adult sites
    const adultEntry: BlockEntry = {
      id: 'adult-blocklist',
      hostname,
      label: hostname,
      createdAt: Date.now(),
      enabled: true
    }
    const adultSettings: Settings = {
      ...DEFAULT_SETTINGS,
      ...settings,
      motivationalMessage: '🚫 This site contains adult content and is permanently blocked. No exceptions.'
    }
    mountOverlay({ entry: adultEntry, settings: adultSettings })
    
    // Close the tab after 3 seconds
    setTimeout(() => {
      window.close()
      // If window.close() doesn't work (not opened by script), redirect to about:blank
      setTimeout(() => {
        window.location.href = 'about:blank'
      }, 100)
    }, 3000)
    
    return
  }

  // ── Check user's custom blocklist ─────────────────────────────────────
  if (!isBlocked(url, blockList)) return

  const entry = blockList.find(
    (e) => e.enabled && hostnameMatches(hostname, e.hostname)
  )
  if (!entry) return

  await recordBlockEvent(hostname)

  if (!document.body) {
    await new Promise<void>((resolve) => {
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true })
    })
  }

  mountOverlay({ entry, settings })
}

/**
 * Monitor video title changes on YouTube to detect if user is lying about their intention.
 * Uses URL tracking to detect actual video navigation, avoiding false triggers from title updates.
 */
async function startVideoMonitoring(): Promise<void> {
  console.log('[VIDEO MONITOR] Starting video monitoring...')
  const hostname = extractHostname(window.location.href)
  console.log('[VIDEO MONITOR] Current hostname:', hostname)
  
  if (!hostname || !hostname.includes('youtube.com')) {
    console.log('[VIDEO MONITOR] Not on YouTube, skipping monitoring')
    return
  }

  console.log('[VIDEO MONITOR] YouTube detected, setting up monitoring')
  let lastCheckedVideoId = ''
  let observer: MutationObserver | null = null

  // Extract video ID from YouTube URL (supports both regular videos and Shorts)
  function getVideoId(url: string): string | null {
    try {
      const urlObj = new URL(url)
      
      // Regular video: youtube.com/watch?v=VIDEO_ID
      const videoParam = urlObj.searchParams.get('v')
      if (videoParam) {
        return videoParam
      }
      
      // Shorts: youtube.com/shorts/VIDEO_ID
      const pathMatch = urlObj.pathname.match(/\/shorts\/([^/?]+)/)
      if (pathMatch) {
        return pathMatch[1]
      }
      
      return null
    } catch {
      return null
    }
  }

  async function checkVideoTitle(): Promise<void> {
    console.log('[VIDEO MONITOR] checkVideoTitle() called')
    
    // Check if this is a new video by comparing video IDs
    const currentVideoId = getVideoId(window.location.href)
    console.log('[VIDEO MONITOR] Current video ID:', currentVideoId)
    console.log('[VIDEO MONITOR] Last checked video ID:', lastCheckedVideoId)
    
    if (!currentVideoId) {
      console.log('[VIDEO MONITOR] No video ID found in URL, not on a video page')
      return
    }
    
    if (currentVideoId === lastCheckedVideoId) {
      console.log('[VIDEO MONITOR] Same video as last check, skipping')
      return
    }
    
    // SPECIAL CASE: YouTube Shorts are ALWAYS entertainment
    const isShorts = window.location.pathname.includes('/shorts/')
    console.log('[VIDEO MONITOR] Is Shorts?', isShorts)
    
    if (isShorts) {
      console.log('[VIDEO MONITOR] SHORTS DETECTED! Blocking immediately...')
      lastCheckedVideoId = currentVideoId
      
      const [{ settings }] = await Promise.all([getAll()])
      
      const shortsEntry: BlockEntry = {
        id: 'shorts-detection',
        hostname: hostname,
        label: hostname,
        createdAt: Date.now(),
        enabled: true
      }

      const shortsSettings: Settings = {
        ...DEFAULT_SETTINGS,
        ...settings,
        motivationalMessage: `🐱😾 You lied to me! YouTube Shorts are pure entertainment! Get back to work!`
      }

      mountOverlay({ entry: shortsEntry, settings: shortsSettings })
      console.log('[VIDEO MONITOR] Shorts overlay mounted successfully')
      
      // Reset lastCheckedVideoId so we can check again if they dismiss the overlay
      lastCheckedVideoId = ''
      return
    }
    
    // Try multiple selectors for YouTube video title (regular videos and Shorts)
    const selectors = [
      // Regular video selectors
      'h1.ytd-watch-metadata',
      'h1.title.ytd-video-primary-info-renderer',
      '#container h1.title',
      'yt-formatted-string.style-scope.ytd-watch-metadata',
      // Shorts selectors
      'h2.title.style-scope.ytd-reel-player-header-renderer',
      '#shorts-player h2.title',
      'ytd-reel-player-header-renderer h2',
      '#reel-player-header h2'
    ]

    let titleElement: HTMLElement | null = null
    for (const selector of selectors) {
      titleElement = document.querySelector(selector)
      if (titleElement) {
        console.log('[VIDEO MONITOR] Found title element with selector:', selector)
        break
      }
    }

    if (!titleElement) {
      console.log('[VIDEO MONITOR] No title element found')
      return
    }

    const videoTitle = titleElement.textContent?.trim()
    console.log('[VIDEO MONITOR] Video title detected:', videoTitle)
    
    if (!videoTitle) {
      console.log('[VIDEO MONITOR] Title is empty, skipping check')
      return
    }

    // Update lastCheckedVideoId BEFORE making the API call
    // This prevents duplicate checks if the function is called multiple times
    lastCheckedVideoId = currentVideoId
    console.log('[VIDEO MONITOR] New video detected, checking content type...')

    try {
      // FIRST: Check if this is entertainment content (immediate block)
      console.log('[VIDEO MONITOR] Calling isEntertainmentContent() with title:', videoTitle)
      const isEntertainment = await isEntertainmentContent(videoTitle)
      console.log('[VIDEO MONITOR] Is entertainment?', isEntertainment)
      
      if (isEntertainment) {
        console.log('[VIDEO MONITOR] ENTERTAINMENT DETECTED! Mounting overlay...')
        // This is entertainment content - block immediately
        const [{ settings }] = await Promise.all([getAll()])
        
        // Create a synthetic block entry for entertainment detection
        const entertainmentEntry: BlockEntry = {
          id: 'entertainment-detection',
          hostname: hostname,
          label: hostname,
          createdAt: Date.now(),
          enabled: true
        }

        // Use entertainment detection message
        const entertainmentSettings: Settings = {
          ...DEFAULT_SETTINGS,
          ...settings,
          motivationalMessage: `🐱😾 You lied to me! "${videoTitle}" is entertainment, not study material! Get back to work!`
        }

        console.log('[VIDEO MONITOR] Overlay config:', { entertainmentEntry, entertainmentSettings })
        // Mount the overlay to block entertainment
        mountOverlay({ entry: entertainmentEntry, settings: entertainmentSettings })
        console.log('[VIDEO MONITOR] Overlay mounted successfully')
        
        // Reset lastCheckedVideoId after blocking so we can check again if they dismiss the overlay
        lastCheckedVideoId = ''
        return
      }
      
      console.log('[VIDEO MONITOR] Educational content detected, allowing access')
      
      // SECOND: If educational, check if user has stated an intention and verify they're not lying
      const hasIntention = sessionStorage.getItem('social-detox-user-intention')
      console.log('[VIDEO MONITOR] Intention exists in sessionStorage:', !!hasIntention)
      
      if (!hasIntention) {
        console.log('[VIDEO MONITOR] No intention saved yet, skipping lie detection')
        return
      }
      
      console.log('[VIDEO MONITOR] Checking if user is lying about their intention...')
      const lieResponse = await checkIfLying(videoTitle)
      console.log('[VIDEO MONITOR] Lie check response:', lieResponse)
      
      if (lieResponse) {
        console.log('[VIDEO MONITOR] LIE DETECTED! Mounting overlay...')
        // User lied! Show the overlay with lie detection message
        const [{ settings }] = await Promise.all([getAll()])
        
        // Create a synthetic block entry for lie detection
        const lieEntry: BlockEntry = {
          id: 'lie-detection',
          hostname: hostname,
          label: hostname,
          createdAt: Date.now(),
          enabled: true
        }

        // Use the lie detection message from chatbot
        const lieSettings: Settings = {
          ...DEFAULT_SETTINGS,
          ...settings,
          motivationalMessage: lieResponse.message
        }

        console.log('[VIDEO MONITOR] Overlay config:', { lieEntry, lieSettings })
        // Mount the overlay to catch the lie
        mountOverlay({ entry: lieEntry, settings: lieSettings })
        console.log('[VIDEO MONITOR] Overlay mounted successfully')
        
        // Reset lastCheckedVideoId after catching a lie so we can check again if they dismiss the overlay
        lastCheckedVideoId = ''
      } else {
        console.log('[VIDEO MONITOR] No lie detected, user is honest')
      }
    } catch (error) {
      console.error('[VIDEO MONITOR] Error checking video content:', error)
    }
  }

  // Wait for the page to be ready
  function waitForTitle(): void {
    console.log('[VIDEO MONITOR] waitForTitle() called')
    const selectors = [
      // Regular video selectors
      'h1.ytd-watch-metadata',
      'h1.title.ytd-video-primary-info-renderer',
      '#container h1.title',
      'yt-formatted-string.style-scope.ytd-watch-metadata',
      // Shorts selectors
      'h2.title.style-scope.ytd-reel-player-header-renderer',
      '#shorts-player h2.title',
      'ytd-reel-player-header-renderer h2',
      '#reel-player-header h2'
    ]

    let titleElement: HTMLElement | null = null
    for (const selector of selectors) {
      titleElement = document.querySelector(selector)
      if (titleElement) {
        console.log('[VIDEO MONITOR] Title element found in waitForTitle with selector:', selector)
        break
      }
    }

    if (titleElement) {
      console.log('[VIDEO MONITOR] Title element found, starting monitoring')
      // Title found, start monitoring
      checkVideoTitle().catch(console.error)

      // Set up MutationObserver to watch for title changes
      observer = new MutationObserver(() => {
        console.log('[VIDEO MONITOR] MutationObserver triggered')
        checkVideoTitle().catch(console.error)
      })

      // Observe the title element and its ancestors
      observer.observe(titleElement, {
        childList: true,
        subtree: true,
        characterData: true
      })
      console.log('[VIDEO MONITOR] MutationObserver set up on title element')

      // Also observe the main content area for navigation changes
      const mainContent = document.querySelector('#content') || document.body
      if (mainContent) {
        observer.observe(mainContent, {
          childList: true,
          subtree: false
        })
        console.log('[VIDEO MONITOR] MutationObserver also watching main content area')
      }
    } else {
      // Title not found yet, retry after a short delay
      console.log('[VIDEO MONITOR] Title element not found yet, retrying in 500ms')
      setTimeout(waitForTitle, 500)
    }
  }

  // Start monitoring after a short delay to let the page load
  console.log('[VIDEO MONITOR] Scheduling waitForTitle in 1 second')
  setTimeout(waitForTitle, 1000)

  // Also check periodically in case MutationObserver misses something
  console.log('[VIDEO MONITOR] Setting up periodic check every 3 seconds')
  setInterval(() => {
    console.log('[VIDEO MONITOR] Periodic check triggered')
    checkVideoTitle().catch(console.error)
  }, 3000)

  // Clean up observer on page unload
  window.addEventListener('beforeunload', () => {
    if (observer) {
      observer.disconnect()
      observer = null
    }
  })
}

checkAndBlock().catch(console.error)

// Start video monitoring after initial check
startVideoMonitoring().catch(console.error)

browser.runtime.onMessage.addListener((message: unknown) => {
  const msg = message as ExtensionMessage
  switch (msg.type) {
    case 'BLOCK_PAGE': {
      if (document.body) {
        mountOverlay(msg.config)
      } else {
        document.addEventListener('DOMContentLoaded', () => {
          mountOverlay(msg.config)
        }, { once: true })
      }
      break
    }
    case 'UNBLOCK_PAGE': {
      unmountOverlay()
      break
    }
  }
})
