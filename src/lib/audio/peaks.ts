export type Peak = { min: number; max: number }
export type Selection = { start: number; end: number }

const MIN_ZOOM = 1
const MAX_ZOOM = 16

export function computePeaks(data: Float32Array, buckets: number): Peak[] {
  const count = Math.floor(buckets)
  if (count <= 0) return []
  if (data.length === 0) return Array.from({ length: count }, () => ({ min: 0, max: 0 }))

  const step = data.length / count
  const peaks: Peak[] = []
  for (let i = 0; i < count; i += 1) {
    const start = Math.min(data.length - 1, Math.floor(i * step))
    const end = Math.min(data.length, Math.max(start + 1, Math.floor((i + 1) * step)))
    let min = 1
    let max = -1
    for (let j = start; j < end; j += 1) {
      if (data[j] < min) min = data[j]
      if (data[j] > max) max = data[j]
    }
    peaks.push({ min, max })
  }
  return peaks
}

export function windowPeaks(peaks: Peak[], from: number, to: number, columns: number): Peak[] {
  const count = Math.floor(columns)
  if (peaks.length === 0 || count <= 0) return []
  const start = Math.max(0, Math.min(1, Math.min(from, to)))
  const end = Math.max(0, Math.min(1, Math.max(from, to)))
  const out: Peak[] = []

  for (let i = 0; i < count; i += 1) {
    const p0 = start + (end - start) * (i / count)
    const p1 = start + (end - start) * ((i + 1) / count)
    const first = Math.min(peaks.length - 1, Math.floor(p0 * peaks.length))
    const last = Math.min(peaks.length, Math.max(first + 1, Math.ceil(p1 * peaks.length)))
    let min = 1
    let max = -1
    for (let j = first; j < last; j += 1) {
      if (peaks[j].min < min) min = peaks[j].min
      if (peaks[j].max > max) max = peaks[j].max
    }
    out.push({ min, max })
  }
  return out
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

export function visibleDuration(duration: number, zoom: number): number {
  return duration / clampZoom(zoom)
}

export function maxScroll(duration: number, zoom: number): number {
  return Math.max(0, duration - visibleDuration(duration, zoom))
}

export function clampScroll(start: number, duration: number, zoom: number): number {
  return Math.min(maxScroll(duration, zoom), Math.max(0, start))
}

export function timeToX(time: number, start: number, visible: number, width: number): number {
  if (visible <= 0 || width <= 0) return 0
  return ((time - start) / visible) * width
}

export function xToTime(x: number, start: number, visible: number, width: number): number {
  if (width <= 0) return start
  return start + (x / width) * visible
}

export function normalizeSelection(a: number, b: number, duration: number): Selection | null {
  if (duration <= 0) return null
  const start = Math.max(0, Math.min(duration, Math.min(a, b)))
  const end = Math.max(0, Math.min(duration, Math.max(a, b)))
  if (end - start < 0.005) return null
  return { start, end }
}
