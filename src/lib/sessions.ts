/**
 * Trading-session clock computed from the device's real current time using
 * each financial centre's own time zone (so daylight-saving shifts are handled
 * by the browser's Intl data). Hours are conventional local business hours.
 */
export type Session = {
  name: string
  city: string
  timeZone: string
  openHour: number
  closeHour: number
}

export const SESSIONS: Session[] = [
  { name: 'Sydney', city: 'Sydney', timeZone: 'Australia/Sydney', openHour: 7, closeHour: 16 },
  { name: 'Tokyo', city: 'Tokyo', timeZone: 'Asia/Tokyo', openHour: 9, closeHour: 18 },
  { name: 'London', city: 'London', timeZone: 'Europe/London', openHour: 8, closeHour: 17 },
  { name: 'New York', city: 'New York', timeZone: 'America/New_York', openHour: 8, closeHour: 17 },
]

function localParts(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: 'numeric',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return {
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    weekday: get('weekday'),
  }
}

export type SessionState = Session & {
  open: boolean
  localTime: string
  /** Minutes until the next open/close transition (same local day only). */
  minutesToChange: number | null
}

export function sessionStates(now: Date): SessionState[] {
  return SESSIONS.map((s) => {
    const { hour, minute, weekday } = localParts(now, s.timeZone)
    const weekend = weekday === 'Sat' || weekday === 'Sun'
    const mins = hour * 60 + minute
    const open = !weekend && mins >= s.openHour * 60 && mins < s.closeHour * 60
    let minutesToChange: number | null = null
    if (!weekend) {
      if (open) minutesToChange = s.closeHour * 60 - mins
      else if (mins < s.openHour * 60) minutesToChange = s.openHour * 60 - mins
    }
    return {
      ...s,
      open,
      localTime: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      minutesToChange,
    }
  })
}

/** Metals and oil CFDs typically pause from Friday ~22:00 UTC to Sunday ~22:00 UTC. */
export function cfdMarketOpen(now: Date) {
  const d = now.getUTCDay()
  const hr = now.getUTCHours()
  if (d === 6) return false
  if (d === 5 && hr >= 22) return false
  if (d === 0 && hr < 22) return false
  return true
}
