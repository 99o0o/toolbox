import { formatHex, type RGB } from './convert'

export type PaletteColor = { hex: string; rgb: RGB; share: number }

type Channel = 'r' | 'g' | 'b'
type Bucket = RGB[]

function channelRange(colors: RGB[], channel: Channel): number {
  let min = 255
  let max = 0
  for (const color of colors) {
    const value = color[channel]
    if (value < min) min = value
    if (value > max) max = value
  }
  return max - min
}

function widestChannel(colors: RGB[]): Channel {
  const ranges: Record<Channel, number> = {
    r: channelRange(colors, 'r'),
    g: channelRange(colors, 'g'),
    b: channelRange(colors, 'b'),
  }
  return (Object.keys(ranges) as Channel[]).reduce((best, key) =>
    ranges[key] > ranges[best] ? key : best,
  )
}

function splitBucket(bucket: Bucket): [Bucket, Bucket] | null {
  if (bucket.length < 2) return null
  const channel = widestChannel(bucket)
  const range = channelRange(bucket, channel)
  if (range === 0) return null

  let min = 255
  let max = 0
  for (const color of bucket) {
    if (color[channel] < min) min = color[channel]
    if (color[channel] > max) max = color[channel]
  }

  const middle = (min + max) / 2
  const left = bucket.filter((color) => color[channel] <= middle)
  const right = bucket.filter((color) => color[channel] > middle)
  if (left.length === 0 || right.length === 0) return null
  return [left, right]
}

function average(colors: RGB[]): RGB {
  const sum = colors.reduce(
    (acc, color) => ({ r: acc.r + color.r, g: acc.g + color.g, b: acc.b + color.b }),
    { r: 0, g: 0, b: 0 },
  )
  return { r: sum.r / colors.length, g: sum.g / colors.length, b: sum.b / colors.length }
}

function distance(a: RGB, b: RGB): number {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b)
}

/** Склеивает почти одинаковые цвета, чтобы артефакты JPEG не давали лишних строк. */
function mergeSimilar(items: PaletteColor[], threshold = 24): PaletteColor[] {
  const merged: PaletteColor[] = []
  for (const item of items) {
    const target = merged.find((entry) => distance(entry.rgb, item.rgb) < threshold)
    if (!target) {
      merged.push({ ...item })
      continue
    }
    const share = target.share + item.share
    target.rgb = {
      r: (target.rgb.r * target.share + item.rgb.r * item.share) / share,
      g: (target.rgb.g * target.share + item.rgb.g * item.share) / share,
      b: (target.rgb.b * target.share + item.rgb.b * item.share) / share,
    }
    target.share = share
    target.hex = formatHex(target.rgb)
  }
  return merged
}

/** Разрезание по середине диапазона: детерминированно, без библиотек. */
export function extractPalette(pixels: RGB[], count: number): PaletteColor[] {
  if (pixels.length === 0 || count < 1) return []
  let buckets: Bucket[] = [pixels]

  while (buckets.length < count) {
    let index = -1
    let bestRange = 0
    buckets.forEach((bucket, position) => {
      const range = Math.max(
        channelRange(bucket, 'r'),
        channelRange(bucket, 'g'),
        channelRange(bucket, 'b'),
      )
      if (range > bestRange) {
        bestRange = range
        index = position
      }
    })
    if (index < 0) break
    const parts = splitBucket(buckets[index])
    if (!parts) break
    buckets = [...buckets.slice(0, index), parts[0], parts[1], ...buckets.slice(index + 1)]
  }

  const total = pixels.length
  const bucketsResult = buckets
    .filter((bucket) => bucket.length > 0)
    .map((bucket) => {
      const rgb = average(bucket)
      return { rgb, hex: formatHex(rgb), share: bucket.length / total }
    })
    .sort((a, b) => b.share - a.share)

  return mergeSimilar(bucketsResult).sort((a, b) => b.share - a.share)
}

/** Берёт равномерную выборку из RGBA-данных canvas, пропуская прозрачные пиксели. */
export function samplePixels(data: Uint8ClampedArray, maxSamples = 20000): RGB[] {
  const total = Math.floor(data.length / 4)
  if (total === 0) return []
  const step = Math.max(1, Math.floor(total / maxSamples))
  const pixels: RGB[] = []
  for (let index = 0; index < total; index += step) {
    const offset = index * 4
    if (data[offset + 3] < 125) continue
    pixels.push({ r: data[offset], g: data[offset + 1], b: data[offset + 2] })
  }
  return pixels
}
