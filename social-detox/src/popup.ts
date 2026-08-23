import {
  getBlockList, getSettings, addToBlockList,
  removeFromBlockList, saveSettings,
  getSchedule, saveSchedule, getAnalytics,
  getRegisteredGmail, saveRegisteredGmail,
  getEmailServiceConfig, saveEmailServiceConfig
} from './storage'
import type { EmailServiceConfig } from './storage'
import { validateUrl } from './utils'
import { isBlockingActiveNow } from './scheduler'
import type { BlockEntry, Settings, Schedule, DayOfWeek } from './types'

// Popular websites for quick add
const POPULAR_SITES = [
  'youtube.com',
  'instagram.com',
  'facebook.com',
  'twitter.com',
  'tiktok.com',
  'reddit.com',
  'netflix.com',
  'twitch.tv',
  'snapchat.com',
  'pinterest.com',
  'linkedin.com',
  'discord.com',
  'whatsapp.com',
  'telegram.org',
  'spotify.com',
  'amazon.com',
  'ebay.com',
  'hulu.com',
  'prime video.com',
  'disney plus.com'
]

// ── Tab switching ──────────────────────────────────────────────────────────
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = (tab as HTMLElement).dataset['tab']!
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'))
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'))
    tab.classList.add('active')
    document.getElementById(`panel-${target}`)?.classList.add('active')
  })
})

// ── Block List ─────────────────────────────────────────────────────────────
const urlInput = document.getElementById('sd-url-input') as HTMLInputElement
const errorEl = document.getElementById('sd-error')!
const blockListEl = document.getElementById('sd-block-list')!
const addBtn = document.getElementById('sd-add-btn')!
const masterToggle = document.getElementById('sd-toggle') as HTMLInputElement
const quickAddSitesEl = document.getElementById('quick-add-sites')!

async function renderQuickAddSites(): Promise<void> {
  const current = await getBlockList()
  const blockedHostnames = new Set(current.map(e => e.hostname.toLowerCase()))
  
  quickAddSitesEl.innerHTML = POPULAR_SITES.map(site => {
    const isBlocked = blockedHostnames.has(site.toLowerCase())
    const btnClass = isBlocked ? 'quick-add-btn added' : 'quick-add-btn'
    const btnText = isBlocked ? '✓ Added' : `+ ${site.split('.')[0]}`
    return `<button class="${btnClass}" data-site="${site}" ${isBlocked ? 'disabled' : ''}>${btnText}</button>`
  }).join('')
  
  // Add click handlers
  quickAddSitesEl.querySelectorAll('.quick-add-btn:not(.added)').forEach(btn => {
    btn.addEventListener('click', async () => {
      const site = (btn as HTMLElement).dataset['site']!
      await addEntry(site)
      await renderQuickAddSites()
    })
  })
}

async function renderBlockList(): Promise<void> {
  const entries = await getBlockList()
  if (entries.length === 0) {
    blockListEl.innerHTML = `
      <li style="color:#aaa;font-size:12px;padding:12px 0;text-align:center">
        No sites blocked yet. Add one above!
      </li>`
    return
  }
  blockListEl.innerHTML = entries.map(e => `
    <li style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f0eeff">
      <span style="font-size:1rem">🚫</span>
      <span style="flex:1;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(e.hostname)}</span>
      <button class="sd-remove-btn" data-id="${e.id}"
        style="padding:3px 10px;background:#fee2e2;color:#b91c1c;border:none;border-radius:6px;cursor:pointer;font-size:11px;font-weight:600">
        Remove
      </button>
    </li>
  `).join('')

  blockListEl.querySelectorAll('.sd-remove-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = (btn as HTMLElement).dataset['id']!
      await removeFromBlockList(id)
      await renderBlockList()
      await renderQuickAddSites()
    })
  })
}

async function addEntry(url: string): Promise<void> {
  const result = validateUrl(url.trim())
  if (!result.valid) { errorEl.textContent = result.error ?? 'Invalid URL'; return }
  errorEl.textContent = ''

  const current = await getBlockList()
  if (current.find(e => e.hostname.toLowerCase() === result.hostname!.toLowerCase())) {
    errorEl.textContent = 'This site is already blocked.'
    return
  }

  const entry: BlockEntry = {
    id: crypto.randomUUID(),
    hostname: result.hostname!,
    label: result.hostname!,
    createdAt: Date.now(),
    enabled: true
  }
  await addToBlockList(entry)
  urlInput.value = ''
  await renderBlockList()
  await renderQuickAddSites()
}

addBtn.addEventListener('click', () => addEntry(urlInput.value).catch(console.error))
urlInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addEntry(urlInput.value).catch(console.error)
})

// Master toggle
async function loadSettings(): Promise<void> {
  const settings = await getSettings()
  masterToggle.checked = settings.enabled
  const adultToggle = document.getElementById('adult-block-toggle') as HTMLInputElement
  if (adultToggle) adultToggle.checked = settings.blockAdultContent !== false
}

masterToggle.addEventListener('change', async (e) => {
  const willBeEnabled = masterToggle.checked
  
  if (!willBeEnabled) {
    // User is trying to DISABLE - show challenge
    e.preventDefault()
    masterToggle.checked = true  // Keep it on until challenge completes
    
    // Lazy load ChallengeModal module
    const { ChallengeModal } = await import('./disable-protection/challenge-modal')
    const modal = new ChallengeModal()
    
    // Setup completion callback - actually disable extension
    modal.onComplete = async () => {
      const current = await getSettings()
      await saveSettings({ ...current, enabled: false })
      masterToggle.checked = false
    }
    
    // Setup cancel callback - keep extension enabled
    modal.onCancel = () => {
      masterToggle.checked = true
    }
    
    // Open the challenge modal
    await modal.open()
  } else {
    // User is ENABLING - allow immediately without challenge
    const current = await getSettings()
    await saveSettings({ ...current, enabled: true })
    
    // Reload all YouTube tabs to activate blocking
    try {
      const tabs = await chrome.tabs.query({})
      for (const tab of tabs) {
        if (tab.url && (tab.url.includes('youtube.com') || tab.url.includes('youtu.be')) && tab.id) {
          chrome.tabs.reload(tab.id)
        }
      }
    } catch (error) {
      console.error('Failed to reload YouTube tabs:', error)
    }
  }
})

// Adult content toggle
document.getElementById('adult-block-toggle')?.addEventListener('change', async (e) => {
  const checked = (e.target as HTMLInputElement).checked
  const current = await getSettings()
  await saveSettings({ ...current, blockAdultContent: checked })
})

// ── Schedule ───────────────────────────────────────────────────────────────
const scheduleEnabledEl = document.getElementById('schedule-enabled') as HTMLInputElement
const scheduleStartEl = document.getElementById('schedule-start') as HTMLInputElement
const scheduleEndEl = document.getElementById('schedule-end') as HTMLInputElement
const daysRowEl = document.getElementById('days-row')!
const scheduleStatusEl = document.getElementById('schedule-status')!

let currentSchedule: Schedule | null = null

async function loadSchedule(): Promise<void> {
  const schedule = await getSchedule()
  currentSchedule = schedule

  scheduleEnabledEl.checked = schedule.enabled
  const win = schedule.windows[0]
  if (win) {
    scheduleStartEl.value = win.startTime
    scheduleEndEl.value = win.endTime

    daysRowEl.querySelectorAll('.day-btn').forEach(btn => {
      const day = parseInt((btn as HTMLElement).dataset['day'] ?? '0') as DayOfWeek
      btn.classList.toggle('active', win.days.includes(day))
    })
  }

  updateScheduleStatus(schedule)
}

function updateScheduleStatus(schedule: Schedule): void {
  if (!schedule.enabled) {
    scheduleStatusEl.className = 'schedule-status'
    scheduleStatusEl.textContent = 'Schedule disabled — blocking always active'
    return
  }
  const active = isBlockingActiveNow(schedule)
  scheduleStatusEl.className = `schedule-status ${active ? 'active-now' : 'inactive-now'}`
  scheduleStatusEl.textContent = active
    ? '✅ Blocking is ACTIVE right now'
    : '⏸️ Blocking is PAUSED right now'
}

async function saveCurrentSchedule(): Promise<void> {
  const activeDays: DayOfWeek[] = []
  daysRowEl.querySelectorAll('.day-btn.active').forEach(btn => {
    activeDays.push(parseInt((btn as HTMLElement).dataset['day'] ?? '0') as DayOfWeek)
  })

  const schedule: Schedule = {
    enabled: scheduleEnabledEl.checked,
    windows: [{
      startTime: scheduleStartEl.value || '09:00',
      endTime: scheduleEndEl.value || '18:00',
      days: activeDays
    }]
  }
  currentSchedule = schedule
  await saveSchedule(schedule)
  updateScheduleStatus(schedule)
}

scheduleEnabledEl.addEventListener('change', () => saveCurrentSchedule().catch(console.error))
scheduleStartEl.addEventListener('change', () => saveCurrentSchedule().catch(console.error))
scheduleEndEl.addEventListener('change', () => saveCurrentSchedule().catch(console.error))

daysRowEl.querySelectorAll('.day-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.classList.toggle('active')
    saveCurrentSchedule().catch(console.error)
  })
})

// ── Analytics mini-stats ───────────────────────────────────────────────────
const miniStatsEl = document.getElementById('mini-stats')!
const openDashboardBtn = document.getElementById('open-dashboard')!

async function loadAnalytics(): Promise<void> {
  const { events } = await getAnalytics()
  const today = new Date().toISOString().slice(0, 10)
  const todayCount = events.filter(e => e.date === today).length
  const totalCount = events.length
  const uniqueSites = new Set(events.map(e => e.hostname)).size

  // 7-day count
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weekStr = weekAgo.toISOString().slice(0, 10)
  const weekCount = events.filter(e => e.date >= weekStr).length

  miniStatsEl.innerHTML = `
    <div class="mini-card"><div class="val">${todayCount}</div><div class="lbl">Today</div></div>
    <div class="mini-card"><div class="val">${weekCount}</div><div class="lbl">This Week</div></div>
    <div class="mini-card"><div class="val">${totalCount}</div><div class="lbl">All Time</div></div>
    <div class="mini-card"><div class="val">${uniqueSites}</div><div class="lbl">Sites</div></div>
  `
}

openDashboardBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') })
})

// ── Settings (API Key) ─────────────────────────────────────────────────────
import { saveApiKey, getApiKey } from './chatbot'

const apiKeyInput = document.getElementById('gemini-api-key') as HTMLInputElement
const saveApiKeyBtn = document.getElementById('save-api-key')!
const apiKeyStatus = document.getElementById('api-key-status')!

async function loadApiKey(): Promise<void> {
  const key = getApiKey()
  if (key) {
    apiKeyInput.value = key
    apiKeyStatus.textContent = '✅ API key saved'
    apiKeyStatus.style.color = '#22c55e'
  }
}

saveApiKeyBtn.addEventListener('click', () => {
  const key = apiKeyInput.value.trim()
  if (!key) {
    apiKeyStatus.textContent = '❌ Please enter an API key'
    apiKeyStatus.style.color = '#ef4444'
    return
  }
  
  saveApiKey(key)
  apiKeyStatus.textContent = '✅ API key saved successfully!'
  apiKeyStatus.style.color = '#22c55e'
  
  setTimeout(() => {
    apiKeyStatus.textContent = ''
  }, 3000)
})

// ── Settings (Gmail Registration) ──────────────────────────────────────────
const gmailInput = document.getElementById('gmail-input') as HTMLInputElement
const saveGmailBtn = document.getElementById('save-gmail-btn')!
const gmailStatus = document.getElementById('gmail-status')!

async function loadGmail(): Promise<void> {
  const email = await getRegisteredGmail()
  if (email) {
    gmailInput.value = email
    gmailStatus.textContent = '✅ Gmail registered'
    gmailStatus.style.color = '#22c55e'
  }
}

saveGmailBtn.addEventListener('click', async () => {
  const email = gmailInput.value.trim()
  
  if (!email) {
    gmailStatus.textContent = '❌ Please enter a Gmail address'
    gmailStatus.style.color = '#ef4444'
    return
  }
  
  if (!email.endsWith('@gmail.com')) {
    gmailStatus.textContent = '❌ Only Gmail addresses are supported'
    gmailStatus.style.color = '#ef4444'
    return
  }
  
  // Basic email format validation
  const emailRegex = /^[^\s@]+@gmail\.com$/
  if (!emailRegex.test(email)) {
    gmailStatus.textContent = '❌ Please enter a valid email address'
    gmailStatus.style.color = '#ef4444'
    return
  }
  
  try {
    await saveRegisteredGmail(email)
    gmailStatus.textContent = '✅ Gmail saved successfully!'
    gmailStatus.style.color = '#22c55e'
    
    setTimeout(() => {
      gmailStatus.textContent = '✅ Gmail registered'
    }, 3000)
  } catch (error) {
    gmailStatus.textContent = `❌ ${(error as Error).message}`
    gmailStatus.style.color = '#ef4444'
  }
})

// ── Settings (Email Service Configuration) ────────────────────────────────
const emailServiceIdInput = document.getElementById('emailjs-service-id') as HTMLInputElement
const emailTemplateIdInput = document.getElementById('emailjs-template-id') as HTMLInputElement
const emailPublicKeyInput = document.getElementById('emailjs-public-key') as HTMLInputElement
const saveEmailConfigBtn = document.getElementById('save-email-config-btn')!
const emailConfigStatus = document.getElementById('email-config-status')!

async function loadEmailServiceConfig(): Promise<void> {
  const config = await getEmailServiceConfig()
  if (config) {
    emailServiceIdInput.value = config.serviceId
    emailTemplateIdInput.value = config.templateId
    emailPublicKeyInput.value = config.publicKey
    emailConfigStatus.textContent = '✅ Email service configured'
    emailConfigStatus.style.color = '#22c55e'
  }
}

saveEmailConfigBtn.addEventListener('click', async () => {
  const serviceId = emailServiceIdInput.value.trim()
  const templateId = emailTemplateIdInput.value.trim()
  const publicKey = emailPublicKeyInput.value.trim()
  
  if (!serviceId || !templateId || !publicKey) {
    emailConfigStatus.textContent = '❌ Please fill in all fields'
    emailConfigStatus.style.color = '#ef4444'
    return
  }
  
  try {
    const config: EmailServiceConfig = {
      serviceId,
      templateId,
      publicKey
    }
    await saveEmailServiceConfig(config)
    emailConfigStatus.textContent = '✅ Configuration saved successfully!'
    emailConfigStatus.style.color = '#22c55e'
    
    setTimeout(() => {
      emailConfigStatus.textContent = '✅ Email service configured'
    }, 3000)
  } catch (error) {
    emailConfigStatus.textContent = `❌ ${(error as Error).message}`
    emailConfigStatus.style.color = '#ef4444'
  }
})

// ── Init ───────────────────────────────────────────────────────────────────
function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

async function init(): Promise<void> {
  await Promise.all([
    renderBlockList(),
    renderQuickAddSites(),
    loadSettings(),
    loadSchedule(),
    loadAnalytics(),
    loadApiKey(),
    loadGmail(),
    loadEmailServiceConfig()
  ])
}

init().catch(console.error)
