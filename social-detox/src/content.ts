import browser from 'webextension-polyfill'
import { mountOverlay, unmountOverlay } from './overlay'
import { getAll } from './storage'
import { isBlocked, extractHostname, hostnameMatches } from './utils'
import type { ExtensionMessage } from './types'

/**
 * Check if the current page should be blocked and mount the overlay if so.
 * This runs on every page load — no message from background needed.
 */
async function checkAndBlock(): Promise<void> {
  const url = window.location.href
  console.log('[social-detox] content script running on:', url)

  if (!url.startsWith('http://') && !url.startsWith('https://')) return

  const { blockList, settings } = await getAll()
  console.log('[social-detox] settings:', settings)
  console.log('[social-detox] blockList:', blockList)

  if (!settings.enabled) {
    console.log('[social-detox] extension disabled, skipping')
    return
  }
  if (!isBlocked(url, blockList)) {
    console.log('[social-detox] URL not blocked:', url)
    return
  }

  const hostname = extractHostname(url)
  if (!hostname) return

  const entry = blockList.find(
    (e) => e.enabled && hostnameMatches(hostname, e.hostname)
  )
  if (!entry) return

  console.log('[social-detox] BLOCKING:', hostname, '— mounting overlay')

  // Wait for body if not ready yet
  if (!document.body) {
    await new Promise<void>((resolve) => {
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true })
    })
  }

  mountOverlay({ entry, settings })
}

// Run immediately on page load
checkAndBlock().catch(console.error)

// Also listen for messages from the background (for future use / settings updates)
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
