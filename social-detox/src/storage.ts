import browser from 'webextension-polyfill'
import type { BlockEntry, BlockList, Settings, Schedule, AnalyticsData, BlockEvent } from './types'
import { DEFAULT_SETTINGS, DEFAULT_SCHEDULE } from './types'

const STORAGE_KEYS = {
  BLOCK_LIST: 'blockList',
  SETTINGS: 'settings',
  SCHEDULE: 'schedule',
  ANALYTICS: 'analytics',
  CHALLENGE_SESSION: 'challengeSession',
  OTP_DATA: 'otpData',
  OTP_RATE_LIMIT: 'otpRateLimit',
  REGISTERED_GMAIL: 'registeredGmail',
  EMAIL_SERVICE_CONFIG: 'emailServiceConfig'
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

// ── Schedule ──────────────────────────────────────────────────────────────

export async function getSchedule(): Promise<Schedule> {
  try {
    const storage = await getStorage()
    const result = await storage.get(STORAGE_KEYS.SCHEDULE)
    const stored = result[STORAGE_KEYS.SCHEDULE] as Schedule | undefined
    return stored ?? { ...DEFAULT_SCHEDULE }
  } catch {
    return { ...DEFAULT_SCHEDULE }
  }
}

export async function saveSchedule(schedule: Schedule): Promise<void> {
  const storage = await getStorage()
  await storage.set({ [STORAGE_KEYS.SCHEDULE]: schedule })
}

// ── Analytics ─────────────────────────────────────────────────────────────

const MAX_DAYS = 30

function todayString(): string {
  return new Date().toISOString().slice(0, 10)
}

function cutoffDate(): string {
  const d = new Date()
  d.setDate(d.getDate() - MAX_DAYS)
  return d.toISOString().slice(0, 10)
}

export async function getAnalytics(): Promise<AnalyticsData> {
  try {
    const storage = await getStorage()
    const result = await storage.get(STORAGE_KEYS.ANALYTICS)
    const stored = result[STORAGE_KEYS.ANALYTICS] as AnalyticsData | undefined
    return stored ?? { events: [] }
  } catch {
    return { events: [] }
  }
}

export async function recordBlockEvent(hostname: string): Promise<void> {
  try {
    const storage = await getStorage()
    const data = await getAnalytics()
    const cutoff = cutoffDate()

    const event: BlockEvent = {
      hostname,
      timestamp: Date.now(),
      date: todayString()
    }

    // Keep only last 30 days
    const trimmed = data.events.filter(e => e.date >= cutoff)
    trimmed.push(event)

    await storage.set({ [STORAGE_KEYS.ANALYTICS]: { events: trimmed } })
  } catch (err) {
    console.error('[social-detox] Failed to record block event:', err)
  }
}

// ── Gmail Registration ────────────────────────────────────────────────────

/**
 * Retrieves the registered Gmail address for OTP delivery.
 * Returns null if no Gmail has been registered.
 */
export async function getRegisteredGmail(): Promise<string | null> {
  try {
    const storage = await getStorage()
    const result = await storage.get(STORAGE_KEYS.REGISTERED_GMAIL)
    return result[STORAGE_KEYS.REGISTERED_GMAIL] ?? null
  } catch (err) {
    console.error('[social-detox] Failed to read registered Gmail:', err)
    return null
  }
}

/**
 * Saves a Gmail address for OTP delivery.
 * Validates that the email address ends with @gmail.com.
 * @throws {Error} If the email is not a valid Gmail address
 */
export async function saveRegisteredGmail(email: string): Promise<void> {
  if (!email.endsWith('@gmail.com')) {
    throw new Error('Only Gmail addresses are supported')
  }
  const storage = await getStorage()
  await storage.set({ [STORAGE_KEYS.REGISTERED_GMAIL]: email })
}

// ── Email Service Configuration ───────────────────────────────────────────

/**
 * Email service configuration for OTP delivery via EmailJS.
 */
export interface EmailServiceConfig {
  /** EmailJS service ID */
  serviceId: string
  /** EmailJS template ID */
  templateId: string
  /** EmailJS public key */
  publicKey: string
}

/**
 * Retrieves the email service configuration for OTP delivery.
 * Returns null if no configuration has been saved.
 */
export async function getEmailServiceConfig(): Promise<EmailServiceConfig | null> {
  try {
    const storage = await getStorage()
    const result = await storage.get(STORAGE_KEYS.EMAIL_SERVICE_CONFIG)
    return result[STORAGE_KEYS.EMAIL_SERVICE_CONFIG] ?? null
  } catch (err) {
    console.error('[social-detox] Failed to read email service config:', err)
    return null
  }
}

/**
 * Saves the email service configuration for OTP delivery.
 * @param config - EmailJS configuration with service ID, template ID, and public key
 */
export async function saveEmailServiceConfig(config: EmailServiceConfig): Promise<void> {
  const storage = await getStorage()
  await storage.set({ [STORAGE_KEYS.EMAIL_SERVICE_CONFIG]: config })
}
