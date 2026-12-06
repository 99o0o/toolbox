export type AdjustValues = {
  brightness: number
  contrast: number
  saturation: number
  temperature: number
}

export type RGBA = [number, number, number, number]

export const NEUTRAL_ADJUST: AdjustValues = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  temperature: 0,
}

export function clampChannel(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)))
}

export function isNeutral(values: AdjustValues): boolean {
  return (
    values.brightness === 0 &&
    values.contrast === 0 &&
    values.saturation === 0 &&
    values.temperature === 0
  )
}

/**
 * Температура сдвигает красный и синий в разные стороны, яркость — все каналы,
 * контраст растягивает вокруг середины, насыщенность — вокруг яркости (Rec. 601).
 */
export function adjustPixel(r: number, g: number, b: number, a: number, values: AdjustValues): RGBA {
  const warm = (values.temperature / 100) * 30
  let red = r + warm
  let green = g
  let blue = b - warm

  const shift = (values.brightness / 100) * 255
  red += shift
  green += shift
  blue += shift

  const contrast = 1 + values.contrast / 100
  red = (red - 128) * contrast + 128
  green = (green - 128) * contrast + 128
  blue = (blue - 128) * contrast + 128

  const saturation = 1 + values.saturation / 100
  const luma = 0.299 * red + 0.587 * green + 0.114 * blue
  red = luma + (red - luma) * saturation
  green = luma + (green - luma) * saturation
  blue = luma + (blue - luma) * saturation

  return [clampChannel(red), clampChannel(green), clampChannel(blue), a]
}

export function adjustImageData(data: Uint8ClampedArray, values: AdjustValues): void {
  if (isNeutral(values)) return
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = adjustPixel(data[i], data[i + 1], data[i + 2], data[i + 3], values)
    data[i] = r
    data[i + 1] = g
    data[i + 2] = b
    data[i + 3] = a
  }
}
