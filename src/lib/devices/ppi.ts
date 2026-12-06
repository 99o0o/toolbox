export type ScreenSpec = {
  diagonalIn: number
  widthPx: number
  heightPx: number
}

export function screenPpi(screen: ScreenSpec): number {
  const { diagonalIn, widthPx, heightPx } = screen
  if (!(diagonalIn > 0) || !(widthPx > 0) || !(heightPx > 0)) return Number.NaN
  return Math.sqrt(widthPx * widthPx + heightPx * heightPx) / diagonalIn
}

export function pixelPitchMm(screen: ScreenSpec): number {
  const ppi = screenPpi(screen)
  if (!Number.isFinite(ppi) || ppi === 0) return Number.NaN
  return 25.4 / ppi
}

export type ScreenComparison = {
  firstPpi: number
  secondPpi: number
  differencePercent: number
  sharper: 'first' | 'second' | 'equal'
}

export function compareScreens(first: ScreenSpec, second: ScreenSpec): ScreenComparison {
  const firstPpi = screenPpi(first)
  const secondPpi = screenPpi(second)
  if (!Number.isFinite(firstPpi) || !Number.isFinite(secondPpi)) {
    return { firstPpi, secondPpi, differencePercent: Number.NaN, sharper: 'equal' }
  }
  const low = Math.min(firstPpi, secondPpi)
  const high = Math.max(firstPpi, secondPpi)
  const differencePercent = low === 0 ? Number.NaN : ((high - low) / low) * 100
  const sharper = Math.abs(firstPpi - secondPpi) < 0.01 ? 'equal' : firstPpi > secondPpi ? 'first' : 'second'
  return { firstPpi, secondPpi, differencePercent, sharper }
}
