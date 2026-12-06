export type WallTime = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

const FALLBACK_ZONES = [
  'UTC',
  'Europe/Moscow',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Paris',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Yekaterinburg',
  'Asia/Novosibirsk',
  'Asia/Vladivostok',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Dubai',
  'Australia/Sydney',
]

export function timeZoneList(): string[] {
  try {
    if (typeof Intl.supportedValuesOf === 'function') {
      return Intl.supportedValuesOf('timeZone')
    }
  } catch {
    // старый браузер — показываем короткий список
  }
  return FALLBACK_ZONES
}

function partsInZone(instant: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = formatter.formatToParts(instant)
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour'),
    minute: read('minute'),
    second: read('second'),
  }
}

export function zoneOffsetMinutes(instant: Date, timeZone: string): number {
  const parts = partsInZone(instant, timeZone)
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  )
  return Math.round((asUtc - instant.getTime()) / 60_000)
}

/** Настенное время в зоне → момент UTC. */
export function zonedTimeToUtc(wall: WallTime, timeZone: string): Date {
  const guess = Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute, 0)
  let instant = guess
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const offset = zoneOffsetMinutes(new Date(instant), timeZone)
    const next = guess - offset * 60_000
    if (next === instant) break
    instant = next
  }
  return new Date(instant)
}

export type ZonedResult = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  weekday: string
  offsetMinutes: number
  text: string
}

const pad = (value: number) => String(value).padStart(2, '0')

export function formatInZone(instant: Date, timeZone: string): ZonedResult {
  const parts = partsInZone(instant, timeZone)
  const weekday = new Intl.DateTimeFormat('ru-RU', { timeZone, weekday: 'long' }).format(instant)
  return {
    ...parts,
    weekday,
    offsetMinutes: zoneOffsetMinutes(instant, timeZone),
    text: `${pad(parts.day)}.${pad(parts.month)}.${parts.year}, ${pad(parts.hour)}:${pad(parts.minute)}`,
  }
}

export function offsetLabel(minutes: number): string {
  const sign = minutes >= 0 ? '+' : '−'
  const absolute = Math.abs(minutes)
  return `UTC${sign}${Math.floor(absolute / 60)}:${pad(absolute % 60)}`
}
