/**
 * Test script to verify blocking logic
 */

// Simulate the utils functions
function extractHostname(url) {
  try {
    const u = new URL(url)
    return u.hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

function hostnameMatches(hostname, pattern) {
  return hostname.toLowerCase() === pattern.toLowerCase()
}

function isBlocked(url, blockList) {
  const hostname = extractHostname(url)
  if (!hostname) return false
  return blockList.some(entry => 
    entry.enabled && hostnameMatches(hostname, entry.hostname)
  )
}

// Test data
const blockList = [
  { id: '1', hostname: 'youtube.com', enabled: true },
  { id: '2', hostname: 'facebook.com', enabled: true },
  { id: '3', hostname: 'twitter.com', enabled: false }, // disabled
]

// Test cases
const testCases = [
  { url: 'https://www.youtube.com/watch?v=abc', expected: true, desc: 'YouTube video' },
  { url: 'https://youtube.com', expected: true, desc: 'YouTube homepage' },
  { url: 'https://www.facebook.com', expected: true, desc: 'Facebook' },
  { url: 'https://twitter.com', expected: false, desc: 'Twitter (disabled)' },
  { url: 'https://google.com', expected: false, desc: 'Google (not blocked)' },
  { url: 'https://www.reddit.com', expected: false, desc: 'Reddit (not in list)' },
]

console.log('Testing blocking logic...\n')

let passed = 0
let failed = 0

testCases.forEach(test => {
  const result = isBlocked(test.url, blockList)
  const status = result === test.expected ? '✅ PASS' : '❌ FAIL'
  if (result === test.expected) {
    passed++
  } else {
    failed++
  }
  console.log(`${status} - ${test.desc}`)
  console.log(`  URL: ${test.url}`)
  console.log(`  Expected: ${test.expected}, Got: ${result}`)
  console.log()
})

console.log(`Results: ${passed} passed, ${failed} failed`)

if (failed === 0) {
  console.log('\n✅ All blocking logic tests passed!')
} else {
  console.log('\n❌ Some tests failed - there may be an issue with the blocking logic')
}
