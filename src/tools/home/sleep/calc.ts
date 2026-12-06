const DAY = 24 * 60
const CYCLE = 90
const FALL_ASLEEP = 15

export function parseTime(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return Number.NaN
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return Number.NaN
  return hours * 60 + minutes
}

export function normalize(minutes: number): number {
  return ((minutes % DAY) + DAY) % DAY
}

export function addMinutes(time: number, delta: number): number {
  if (!Number.isFinite(time) || !Number.isFinite(delta)) return Number.NaN
  return normalize(time + delta)
}

export function formatTime(minutes: number): string {
  if (!Number.isFinite(minutes)) return '—'
  const total = normalize(Math.round(minutes))
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function bedtimes(wake: number, cycles: number[]): number[] {
  return cycles.map((count) => addMinutes(wake, -(count * CYCLE + FALL_ASLEEP)))
}

export function wakeTimes(bed: number, cycles: number[]): number[] {
  return cycles.map((count) => addMinutes(bed, count * CYCLE + FALL_ASLEEP))
}
