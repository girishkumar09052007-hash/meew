/**
 * Built-in adult content blocklist.
 * These sites are always blocked when the extension is enabled,
 * regardless of the user's custom blocklist.
 */

export const ADULT_HOSTNAMES = new Set([
  // Major adult sites
  'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com',
  'redtube.com', 'youporn.com', 'tube8.com', 'spankbang.com',
  'pornhub.org', 'brazzers.com', 'bangbros.com', 'realitykings.com',
  'naughtyamerica.com', 'digitalplayground.com', 'mofos.com',
  'twistys.com', 'babes.com', 'wicked.com', 'vivid.com',
  'adultfriendfinder.com', 'ashleymadison.com', 'fling.com',
  'chaturbate.com', 'myfreecams.com', 'livejasmin.com', 'cam4.com',
  'stripchat.com', 'bongacams.com', 'camsoda.com', 'flirt4free.com',
  'onlyfans.com', 'manyvids.com', 'clips4sale.com',
  'rule34.xxx', 'e621.net', 'gelbooru.com', 'danbooru.donmai.us',
  'nhentai.net', 'hentaihaven.xxx', 'hanime.tv',
  'sex.com', 'porn.com', 'xxx.com', 'adult.com',
  'xtube.com', 'gaytube.com', 'gaymaletube.com',
  'motherless.com', 'imagefap.com', 'xfantasy.com',
  'beeg.com', 'drtuber.com', 'tnaflix.com', 'empflix.com',
  'porntrex.com', 'txxx.com', 'hclips.com', 'hdzog.com',
  'fuq.com', 'faphouse.com', 'pornone.com', 'eporner.com',
  'porndoe.com', 'porndig.com', 'pornhat.com', 'pornhd.com',
])

/**
 * Returns true if the hostname is in the built-in adult blocklist.
 * Also checks if the hostname is a subdomain of a blocked domain.
 */
export function isAdultSite(hostname: string): boolean {
  const h = hostname.toLowerCase()

  // Direct match
  if (ADULT_HOSTNAMES.has(h)) return true

  // Subdomain match — e.g. www.pornhub.com
  for (const blocked of ADULT_HOSTNAMES) {
    if (h.endsWith('.' + blocked)) return true
  }

  // Keyword-based catch-all for unknown adult domains
  const adultKeywords = ['porn', 'xxx', 'sex', 'adult', 'hentai', 'erotic', 'nude', 'nsfw']
  const parts = h.split('.')
  const domainName = parts.length >= 2 ? parts[parts.length - 2] ?? '' : ''
  const tld = parts[parts.length - 1] ?? ''

  if (tld === 'xxx' || tld === 'adult' || tld === 'sex') return true
  if (adultKeywords.some(kw => domainName.includes(kw))) return true

  return false
}
