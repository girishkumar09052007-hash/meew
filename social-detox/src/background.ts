import browser from 'webextension-polyfill'
import { getAll } from './storage'
import { isBlocked, extractHostname, hostnameMatches } from './utils'
import type { ExtensionMessage } from './types'

/**
 * Sends a BLOCK_PAGE message to the content script in the given tab.
 * The content script is already injected via manifest content_scripts,
 * so we just send the message directly. A small retry handles the rare
 * case where the content script hasn't registered its listener yet.
 */
async function sendBlockMessage(
  tabId: number,
  message: ExtensionMessage
): Promise<void> {
  // Retry up to 3 times with a short delay — the content script is
  // declared in the manifest so it will be present, but may not have
  // registered its onMessage listener yet on very fast navigations.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await browser.tabs.sendMessage(tabId, message)
      return
    } catch {
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 100))
      }
    }
  }
  console.warn(`[social-detox] Could not reach content script in tab ${tabId}`)
}

// Listen for committed navigations
browser.webNavigation.onCommitted.addListener(async ({ tabId, url }) => {
  if (!url) return

  try {
    const { blockList, settings } = await getAll()

    if (!settings.enabled) return

    if (!isBlocked(url, blockList)) return

    const hostname = extractHostname(url)
    if (!hostname) return

    const entry = blockList.find(
      (e) => e.enabled && hostnameMatches(hostname, e.hostname)
    )
    if (!entry) return

    const message: ExtensionMessage = {
      type: 'BLOCK_PAGE',
      config: { entry, settings }
    }

    await sendBlockMessage(tabId, message)
  } catch (err) {
    console.error('[social-detox] Error in onCommitted handler:', err)
  }
})

// Initialize defaults on install
browser.runtime.onInstalled.addListener(async () => {
  console.log('[social-detox] Extension installed/updated')
})
