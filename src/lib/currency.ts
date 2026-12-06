export type RubPerUnit = Record<string, number>

function rateOf(code: string, rubPerUnit: RubPerUnit): number {
  if (code === 'RUB') return 1
  const rate = rubPerUnit[code]
  return Number.isFinite(rate) && rate > 0 ? rate : Number.NaN
}

export function convert(amount: number, from: string, to: string, rubPerUnit: RubPerUnit): number {
  const result = (amount * rateOf(from, rubPerUnit)) / rateOf(to, rubPerUnit)
  return Number.isFinite(result) ? result : Number.NaN
}

export function crossRate(from: string, to: string, rubPerUnit: RubPerUnit): number {
  const result = rateOf(from, rubPerUnit) / rateOf(to, rubPerUnit)
  return Number.isFinite(result) ? result : Number.NaN
}

export function invert(rate: number): number {
  return Number.isFinite(rate) && rate !== 0 ? 1 / rate : Number.NaN
}
