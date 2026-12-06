export type RGB = { r: number; g: number; b: number }

export type ReplaceOptions = {
  target: RGB
  replacement: RGB
  tolerance: number
}

export const MAX_COLOR_DISTANCE = Math.sqrt(3 * 255 * 255)

export function colorDistance(a: RGB, b: RGB): number {
  const dr = a.r - b.r
  const dg = a.g - b.g
  const db = a.b - b.b
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

/** tolerance 0…100 растягивается на всю диагональ RGB (0…≈441,67). */
export function toleranceToDistance(tolerance: number): number {
  const clamped = Math.min(100, Math.max(0, tolerance))
  return (clamped / 100) * MAX_COLOR_DISTANCE
}

export function hexToRgb(hex: string): RGB | null {
  const value = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(value)) return null
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  }
}

export function rgbToHex(color: RGB): string {
  const part = (value: number) =>
    Math.min(255, Math.max(0, Math.round(value))).toString(16).padStart(2, '0')
  return `#${part(color.r)}${part(color.g)}${part(color.b)}`
}

/** Заменяет похожие пиксели, возвращает их число. Полностью прозрачные пропускает. */
export function replaceColor(data: Uint8ClampedArray, options: ReplaceOptions): number {
  const limit = toleranceToDistance(options.tolerance)
  const { target, replacement } = options
  let matched = 0

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue
    const distance = colorDistance(
      { r: data[i], g: data[i + 1], b: data[i + 2] },
      target,
    )
    if (distance > limit) continue
    data[i] = replacement.r
    data[i + 1] = replacement.g
    data[i + 2] = replacement.b
    matched += 1
  }

  return matched
}
