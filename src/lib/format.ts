const LOCALE = 'ru-RU'
const EMPTY = '—'
const FILE_UNITS = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ', 'ПБ']

export function formatNumber(value: number, fractionDigits = 2): string {
  if (!Number.isFinite(value)) return EMPTY
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  }).format(value)
}

export function formatMoney(value: number, currency = 'RUB'): string {
  if (!Number.isFinite(value)) return EMPTY
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatPercent(fraction: number, fractionDigits = 2): string {
  if (!Number.isFinite(fraction)) return EMPTY
  return new Intl.NumberFormat(LOCALE, {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  }).format(fraction)
}

export function formatFileSize(bytes: number, fractionDigits = 1): string {
  if (!Number.isFinite(bytes)) return EMPTY
  const sign = bytes < 0 ? '-' : ''
  let value = Math.abs(bytes)
  let unit = 0
  while (value >= 1024 && unit < FILE_UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  const digits = unit === 0 ? 0 : fractionDigits
  const text = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
  return `${sign}${text} ${FILE_UNITS[unit]}`
}

/** Секунды в часы:минуты:секунды. Для аудио и таймеров. */
export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.round(seconds)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const rest = total % 60
  const pad = (value: number) => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${minutes}:${pad(rest)}`
}

/** Принимает «1 234,5», «1234.5», «1 234,5 ₽». Возвращает NaN, если числа нет. */
export function parseNumber(input: string): number {
  const cleaned = input.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').replace(/[^\d.-]/g, '')
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return Number.NaN
  return Number(cleaned)
}
