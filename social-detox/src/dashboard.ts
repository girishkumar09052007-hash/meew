import { getAnalytics } from './storage'
import type { BlockEvent } from './types'

async function renderDashboard(): Promise<void> {
  const content = document.getElementById('content')
  if (!content) return

  const { events } = await getAnalytics()

  if (events.length === 0) {
    content.innerHTML = `
      <button class="back-btn" id="close-btn">← Close Tab</button>
      <div class="empty">
        <p style="font-size:2rem;margin-bottom:12px">🐱</p>
        <p>No data yet. Add sites to your blocklist and start browsing!</p>
      </div>
    `
    document.getElementById('close-btn')?.addEventListener('click', closeTab)
    return
  }

  // ── Compute stats ──────────────────────────────────────────────────────
  const today = new Date().toISOString().slice(0, 10)
  const todayCount = events.filter(e => e.date === today).length
  const totalCount = events.length

  const siteMap = new Map<string, number>()
  for (const e of events) {
    siteMap.set(e.hostname, (siteMap.get(e.hostname) ?? 0) + 1)
  }
  const uniqueSites = siteMap.size

  const days14 = getLast14Days()
  const dayMap = new Map<string, number>()
  for (const e of events) {
    dayMap.set(e.date, (dayMap.get(e.date) ?? 0) + 1)
  }
  const maxDay = Math.max(...days14.map(d => dayMap.get(d) ?? 0), 1)

  const topSites = [...siteMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7)
  const maxSite = topSites[0]?.[1] ?? 1
  const streak = computeStreak(events)

  // ── Render ─────────────────────────────────────────────────────────────
  content.innerHTML = `
    <button class="back-btn" id="close-btn">← Close Tab</button>

    <div class="cards">
      <div class="card"><div class="value">${todayCount}</div><div class="label">Blocks Today</div></div>
      <div class="card"><div class="value">${totalCount}</div><div class="label">Total Blocks</div></div>
      <div class="card"><div class="value">${uniqueSites}</div><div class="label">Sites Blocked</div></div>
      <div class="card"><div class="value">${streak}</div><div class="label">Day Streak 🔥</div></div>
    </div>

    <div class="section">
      <h2>📊 Last 14 Days</h2>
      <div class="bar-chart">
        ${days14.map(date => {
          const count = dayMap.get(date) ?? 0
          const heightPct = Math.round((count / maxDay) * 100)
          const label = date.slice(5)
          return `
            <div class="bar-col">
              <div class="bar" style="height:${heightPct}%" data-count="${count} blocks"></div>
              <span class="bar-label">${label}</span>
            </div>
          `
        }).join('')}
      </div>
    </div>

    <div class="section">
      <h2>🏆 Most Blocked Sites</h2>
      ${topSites.map(([site, count], i) => `
        <div class="site-row">
          <div class="site-rank">${i + 1}</div>
          <div class="site-name">${escapeHtml(site)}</div>
          <div class="site-bar-wrap">
            <div class="site-bar-fill" style="width:${Math.round((count / maxSite) * 100)}%"></div>
          </div>
          <div class="site-count">${count}</div>
        </div>
      `).join('')}
    </div>

    <div class="section">
      <h2>📅 Recent Activity</h2>
      ${getRecentActivity(events)}
    </div>
  `

  // Wire close button after innerHTML is set
  document.getElementById('close-btn')?.addEventListener('click', closeTab)
}

function closeTab(): void {
  // Try window.close() first — works if the tab was opened by the extension
  window.close()
  // Fallback: navigate back in history
  setTimeout(() => {
    if (!window.closed) history.back()
  }, 100)
}

function getLast14Days(): string[] {
  const days: string[] = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

function computeStreak(events: BlockEvent[]): number {
  const dates = new Set(events.map(e => e.date))
  let streak = 0
  const d = new Date()
  while (true) {
    const dateStr = d.toISOString().slice(0, 10)
    if (!dates.has(dateStr)) break
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

function getRecentActivity(events: BlockEvent[]): string {
  const recent = [...events].sort((a, b) => b.timestamp - a.timestamp).slice(0, 10)
  if (recent.length === 0) return '<div class="empty">No recent activity</div>'
  return recent.map(e => `
    <div class="site-row">
      <div style="font-size:1.1rem">🚫</div>
      <div class="site-name">${escapeHtml(e.hostname)}</div>
      <div style="font-size:0.75rem;color:rgba(200,200,220,0.4)">${new Date(e.timestamp).toLocaleString()}</div>
    </div>
  `).join('')
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

renderDashboard().catch(console.error)
