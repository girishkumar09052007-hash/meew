import type { BlockList } from './types'

/**
 * Extracts the lowercase hostname from a URL string.
 * Returns null for non-HTTP URLs (chrome://, about:blank, data:, etc.)
 * or any malformed URL that cannot be parsed.
 */
export function extractHostname(url: string): string | null {
  if (!url || url.trim() === '') return null

  try {
    const parsed = new URL(url)
    // Only handle http/https — treat chrome://, about:, data:, etc. as unblocked
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    const hostname = parsed.hostname.toLowerCase()
    return hostname || null
  } catch {
    return null
  }
}

/**
 * Returns true if `candidate` hostname matches `pattern` hostname.
 * Matches exact equality or subdomain relationship
 * (candidate ends with "." + pattern).
 * Case-insensitive.
 */
export function hostnameMatches(candidate: string, pattern: string): boolean {
  const c = candidate.toLowerCase()
  const p = pattern.toLowerCase()

  if (c === p) return true
  if (c.endsWith('.' + p)) return true

  return false
}

/**
 * Returns true if the given URL matches any enabled entry in the blocklist.
 * Returns false for empty blocklists, malformed URLs, or non-HTTP URLs.
 */
export function isBlocked(url: string, blockList: BlockList): boolean {
  if (!url || blockList.length === 0) return false

  const hostname = extractHostname(url)
  if (hostname === null) return false

  for (const entry of blockList) {
    if (entry.enabled && hostnameMatches(hostname, entry.hostname)) {
      return true
    }
  }

  return false
}

/** Result of URL validation */
export interface ValidateUrlResult {
  valid: boolean
  hostname: string | null
  error: string | null
}

/** Simple IPv4 pattern */
const IP_ADDRESS_PATTERN = /^(\d{1,3}\.){3}\d{1,3}$/

/**
 * Validates a user-supplied URL or hostname string.
 * Accepts input with or without a protocol prefix.
 * Rejects empty strings, IP addresses, and malformed URLs.
 */
export function validateUrl(input: string): ValidateUrlResult {
  const trimmed = input.trim()

  if (trimmed === '') {
    return { valid: false, hostname: null, error: 'URL cannot be empty' }
  }

  // Prepend protocol if missing so URL constructor can parse it
  const withProtocol =
    trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : 'https://' + trimmed

  let parsed: URL
  try {
    parsed = new URL(withProtocol)
  } catch {
    return { valid: false, hostname: null, error: 'Invalid URL format' }
  }

  const hostname = parsed.hostname.toLowerCase()

  if (!hostname) {
    return { valid: false, hostname: null, error: 'Could not extract hostname' }
  }

  if (IP_ADDRESS_PATTERN.test(hostname)) {
    return { valid: false, hostname: null, error: 'IP addresses are not supported' }
  }

  return { valid: true, hostname, error: null }
}
