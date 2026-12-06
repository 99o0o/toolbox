const DAY_MS = 86_400_000

export function parseDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  if (Number.isNaN(date.getTime())) return null
  if (date.toISOString().slice(0, 10) !== value) return null
  return date
}

export function formatDateInput(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function dayDifference(from: string, to: string): number {
  const start = parseDateInput(from)
  const end = parseDateInput(to)
  if (!start || !end) return Number.NaN
  return Math.round((end.getTime() - start.getTime()) / DAY_MS)
}

export function addDays(value: string, days: number): string {
  const date = parseDateInput(value)
  if (!date || !Number.isFinite(days)) return ''
  return formatDateInput(new Date(date.getTime() + Math.trunc(days) * DAY_MS))
}

export function weekdayRu(value: string): string {
  const date = parseDateInput(value)
  if (!date) return ''
  return new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', weekday: 'long' }).format(date)
}

export function daysUntil(target: string, today = new Date()): number {
  const end = parseDateInput(target)
  if (!end) return Number.NaN
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((end.getTime() - start) / DAY_MS)
}

export function todayInput(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
