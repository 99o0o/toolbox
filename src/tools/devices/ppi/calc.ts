export function ppi(width: number, height: number, diagonal: number): number {
  if (!(width > 0) || !(height > 0) || !(diagonal > 0)) return Number.NaN
  return Math.sqrt(width * width + height * height) / diagonal
}

export function pixelSizeMm(width: number, height: number, diagonal: number): number {
  const density = ppi(width, height, diagonal)
  if (!Number.isFinite(density)) return Number.NaN
  return 25.4 / density
}

export function ppiGrade(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '—'
  if (value < 110) return 'низкая'
  if (value > 160) return 'высокая'
  return 'обычная'
}
