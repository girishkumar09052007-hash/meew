/**
 * Represents a single blocked site configuration.
 */
export interface BlockEntry {
  /** UUID, generated on creation */
  id: string
  /** Normalized hostname, e.g. "twitter.com" — no protocol, no path, no port */
  hostname: string
  /** Display name, e.g. "Twitter" */
  label: string
  /** Unix timestamp (ms) */
  createdAt: number
  /** Per-entry toggle */
  enabled: boolean
}

/** Which cat character to show on the overlay */
export type CatVariant = 'tabby' | 'tuxedo' | 'orange' | 'calico'

/**
 * Global extension configuration.
 */
export interface Settings {
  /** Master on/off switch */
  enabled: boolean
  /** 0 = no timer, >0 = auto-dismiss after N seconds (max 3600) */
  cooldownSeconds: number
  /** Which cat character to show */
  catVariant: CatVariant
  /** Custom message shown on overlay (max 200 chars) */
  motivationalMessage: string
}

/** The full blocklist */
export type BlockList = BlockEntry[]

/**
 * Passed from background worker to content script via message.
 */
export interface BlockConfig {
  entry: BlockEntry
  settings: Settings
}

/**
 * Union type for all inter-component messages.
 */
export type ExtensionMessage =
  | { type: 'BLOCK_PAGE'; config: BlockConfig }
  | { type: 'UNBLOCK_PAGE' }
  | { type: 'SETTINGS_UPDATED'; settings: Settings }

/** Default settings used when none are stored */
export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  cooldownSeconds: 0,
  catVariant: 'tabby',
  motivationalMessage: 'Stay focused! You got this.'
}
