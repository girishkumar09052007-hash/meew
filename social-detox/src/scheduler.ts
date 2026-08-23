import type { Schedule, DayOfWeek } from './types'

/**
 * Returns true if blocking should be active right now based on the schedule.
 * If schedule is disabled, always returns true (blocking is always active).
 */
export function isBlockingActiveNow(schedule: Schedule): boolean {
  if (!schedule.enabled) return true

  const now = new Date()
  const currentDay = now.getDay() as DayOfWeek
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  for (const window of schedule.windows) {
    if (!window.days.includes(currentDay)) continue

    const [startH, startM] = window.startTime.split(':').map(Number)
    const [endH, endM] = window.endTime.split(':').map(Number)
    const startMinutes = (startH ?? 0) * 60 + (startM ?? 0)
    const endMinutes = (endH ?? 0) * 60 + (endM ?? 0)

    if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
      return true
    }
  }

  return false
}

/** Format a DayOfWeek number to a short label */
export const DAY_LABELS: Record<DayOfWeek, string> = {
  0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed',
  4: 'Thu', 5: 'Fri', 6: 'Sat'
}
