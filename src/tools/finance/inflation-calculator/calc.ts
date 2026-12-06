import { INFLATION, INFLATION_YEARS, type InflationCountry } from '@/data/inflation'

function isValidYear(year: number): boolean {
  return (
    Number.isInteger(year) && year >= INFLATION_YEARS.min && year <= INFLATION_YEARS.max
  )
}

export function cumulativeFactor(
  country: InflationCountry,
  from: number,
  to: number,
): number {
  if (!isValidYear(from) || !isValidYear(to)) return Number.NaN
  if (from === to) return 1

  const start = Math.min(from, to)
  const end = Math.max(from, to)
  let factor = 1
  for (let year = start + 1; year <= end; year += 1) {
    const rate = INFLATION[country][year]
    if (typeof rate !== 'number' || !Number.isFinite(rate)) return Number.NaN
    factor *= 1 + rate / 100
  }

  return from < to ? factor : 1 / factor
}

export function convertAmount(
  amount: number,
  country: InflationCountry,
  from: number,
  to: number,
): number {
  const result = amount * cumulativeFactor(country, from, to)
  return Number.isFinite(result) ? result : Number.NaN
}

export function cumulativePercent(
  country: InflationCountry,
  from: number,
  to: number,
): number {
  return (cumulativeFactor(country, from, to) - 1) * 100
}
