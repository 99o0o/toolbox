export type PercentMode = 'of' | 'share' | 'plus' | 'minus'

export function percentOf(value: number, percent: number): number {
  return (value * percent) / 100
}

/** Доля part от total как дробь — для formatPercent. */
export function shareOf(part: number, total: number): number {
  if (total === 0) return Number.NaN
  return part / total
}

export function addPercent(value: number, percent: number): number {
  return value * (1 + percent / 100)
}

export function subtractPercent(value: number, percent: number): number {
  return value * (1 - percent / 100)
}
