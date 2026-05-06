import browser from 'webextension-polyfill'
import type { BlockEntry, BlockList, Settings } from './types'
import { DEFAULT_SETTINGS } from './types'

const STORAGE_KEYS = {
  BLOCK_LIST: 'blockList',
  SETTINGS: 'settings'
} as const

/**
 * Attempts to use sync storage, falling back to local if unavailable.
 */
async function getStorage(): Promise<browser.Storage.StorageArea> {
  try {
    // Quick probe to see if sync is available
    await browser.storage.sync.get(null)
    return browser.storage.sync
  } catch {
    console.warn('[social-detox] storage.sync unavailable, falling back to local')
    return browser.storage.local
  }
}

/**
 * Retrieves the current settings from storage.
 * Returns DEFAULT_SETTINGS if none are stored.
 */
export async function getSettings(): Promise<Settings> {
  try {
    const storage = await getStorage()
    const result = await storage.get(STORAGE_KEYS.SETTINGS)
    const stored = result[STORAGE_KEYS.SETTINGS] as Settings | undefined
    return stored ?? { ...DEFAULT_SETTINGS }
  } catch (err) {
    console.error('[social-detox] Failed to read settings:', err)
    return { ...DEFAULT_SETTINGS }
  }
}

/**
 * Persists settings to storage.
 */
export async function saveSettings(settings: Settings): Promise<void> {
  const storage = await getStorage()
  await storage.set({ [STORAGE_KEYS.SETTINGS]: settings })
}

/**
 * Retrieves the current blocklist from storage.
 * Returns an empty array if none is stored.
 */
export async function getBlockList(): Promise<BlockList> {
  try {
    const storage = await getStorage()
    const result = await storage.get(STORAGE_KEYS.BLOCK_LIST)
    const stored = result[STORAGE_KEYS.BLOCK_LIST] as BlockList | undefined
    return stored ?? []
  } catch (err) {
    console.error('[social-detox] Failed to read blocklist:', err)
    return []
  }
}

/**
 * Adds an entry to the blocklist.
 * Guards against duplicate hostnames — throws if the hostname already exists.
 */
export async function addToBlockList(entry: BlockEntry): Promise<void> {
  const storage = await getStorage()
  const current = await getBlockList()

  const duplicate = current.find(
    (e) => e.hostname.toLowerCase() === entry.hostname.toLowerCase()
  )
  if (duplicate) {
    throw new Error(`Hostname "${entry.hostname}" is already in the blocklist`)
  }

  const updated: BlockList = [...current, entry]
  await storage.set({ [STORAGE_KEYS.BLOCK_LIST]: updated })
}

/**
 * Removes an entry from the blocklist by its ID.
 * No-op if the ID does not exist.
 */
export async function removeFromBlockList(id: string): Promise<void> {
  const storage = await getStorage()
  const current = await getBlockList()
  const updated = current.filter((e) => e.id !== id)
  await storage.set({ [STORAGE_KEYS.BLOCK_LIST]: updated })
}

/**
 * Clears the entire blocklist.
 */
export async function clearBlockList(): Promise<void> {
  const storage = await getStorage()
  await storage.set({ [STORAGE_KEYS.BLOCK_LIST]: [] })
}

/** Convenience: get both blocklist and settings in one call */
export async function getAll(): Promise<{ blockList: BlockList; settings: Settings }> {
  const [blockList, settings] = await Promise.all([getBlockList(), getSettings()])
  return { blockList, settings }
}
