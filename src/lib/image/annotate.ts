export type Rect = { x: number; y: number; w: number; h: number }
export type PixelRect = { x: number; y: number; w: number; h: number }
export type CensorMode = 'pixels' | 'blur' | 'bar'

export type CensorOptions = {
  blocks?: number
  blurRadius?: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Рамка из двух точек в долях 0…1, независимо от направления протяжки. */
export function normalizeRect(x1: number, y1: number, x2: number, y2: number): Rect {
  const ax = clamp(x1, 0, 1)
  const ay = clamp(y1, 0, 1)
  const bx = clamp(x2, 0, 1)
  const by = clamp(y2, 0, 1)
  return {
    x: Math.min(ax, bx),
    y: Math.min(ay, by),
    w: Math.abs(bx - ax),
    h: Math.abs(by - ay),
  }
}

export function clampRect(rect: Rect): Rect {
  const w = clamp(rect.w, 0, 1)
  const h = clamp(rect.h, 0, 1)
  return {
    x: clamp(rect.x, 0, 1 - w),
    y: clamp(rect.y, 0, 1 - h),
    w,
    h,
  }
}

export function pixelRect(rect: Rect, width: number, height: number): PixelRect {
  const safe = clampRect(rect)
  const left = Math.round(safe.x * width)
  const top = Math.round(safe.y * height)
  const right = Math.round((safe.x + safe.w) * width)
  const bottom = Math.round((safe.y + safe.h) * height)
  return {
    x: clamp(left, 0, width),
    y: clamp(top, 0, height),
    w: clamp(right - left, 0, width - clamp(left, 0, width)),
    h: clamp(bottom - top, 0, height - clamp(top, 0, height)),
  }
}

/** Сторона квадратного блока пикселизации: чем меньше делений, тем крупнее блоки. */
export function pixelBlockSize(width: number, height: number, blocks = 12): number {
  const safeBlocks = Math.max(1, Math.round(blocks))
  return Math.max(1, Math.round(Math.min(width, height) / safeBlocks))
}

function blurRegion(
  data: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
): void {
  const region = new Uint8ClampedArray(w * h * 4)
  for (let row = 0; row < h; row += 1) {
    for (let col = 0; col < w; col += 1) {
      const from = ((y + row) * width + x + col) * 4
      const to = (row * w + col) * 4
      region[to] = data[from]
      region[to + 1] = data[from + 1]
      region[to + 2] = data[from + 2]
      region[to + 3] = data[from + 3]
    }
  }

  const temp = new Uint8ClampedArray(region.length)
  const pass = (
    source: Uint8ClampedArray,
    target: Uint8ClampedArray,
    length: number,
    lines: number,
    stride: number,
    horizontal: boolean,
  ) => {
    for (let line = 0; line < lines; line += 1) {
      for (let index = 0; index < length; index += 1) {
        let r = 0
        let g = 0
        let b = 0
        let a = 0
        let count = 0
        for (let offset = -radius; offset <= radius; offset += 1) {
          const neighbour = clamp(index + offset, 0, length - 1)
          const at = horizontal ? (line * stride + neighbour) * 4 : (neighbour * stride + line) * 4
          r += source[at]
          g += source[at + 1]
          b += source[at + 2]
          a += source[at + 3]
          count += 1
        }
        const at = horizontal ? (line * stride + index) * 4 : (index * stride + line) * 4
        target[at] = r / count
        target[at + 1] = g / count
        target[at + 2] = b / count
        target[at + 3] = a / count
      }
    }
  }

  pass(region, temp, w, h, w, true)
  pass(temp, region, h, w, w, false)

  for (let row = 0; row < h; row += 1) {
    for (let col = 0; col < w; col += 1) {
      const from = (row * w + col) * 4
      const to = ((y + row) * width + x + col) * 4
      data[to] = region[from]
      data[to + 1] = region[from + 1]
      data[to + 2] = region[from + 2]
      data[to + 3] = region[from + 3]
    }
  }
}

function pixelate(
  data: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  w: number,
  h: number,
  block: number,
): void {
  for (let top = 0; top < h; top += block) {
    for (let left = 0; left < w; left += block) {
      const blockW = Math.min(block, w - left)
      const blockH = Math.min(block, h - top)
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      let count = 0
      for (let row = 0; row < blockH; row += 1) {
        for (let col = 0; col < blockW; col += 1) {
          const at = ((y + top + row) * width + x + left + col) * 4
          r += data[at]
          g += data[at + 1]
          b += data[at + 2]
          a += data[at + 3]
          count += 1
        }
      }
      const value = [r / count, g / count, b / count, a / count]
      for (let row = 0; row < blockH; row += 1) {
        for (let col = 0; col < blockW; col += 1) {
          const at = ((y + top + row) * width + x + left + col) * 4
          data[at] = value[0]
          data[at + 1] = value[1]
          data[at + 2] = value[2]
          data[at + 3] = value[3]
        }
      }
    }
  }
}

export function censorImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  rect: Rect,
  mode: CensorMode,
  options: CensorOptions = {},
): void {
  const area = pixelRect(rect, width, height)
  if (area.w < 1 || area.h < 1) return

  if (mode === 'bar') {
    for (let row = 0; row < area.h; row += 1) {
      for (let col = 0; col < area.w; col += 1) {
        const at = ((area.y + row) * width + area.x + col) * 4
        data[at] = 0
        data[at + 1] = 0
        data[at + 2] = 0
        data[at + 3] = 255
      }
    }
    return
  }

  if (mode === 'pixels') {
    const block = pixelBlockSize(area.w, area.h, options.blocks ?? 12)
    pixelate(data, width, area.x, area.y, area.w, area.h, block)
    return
  }

  const radius = options.blurRadius ?? Math.max(1, Math.round(Math.min(area.w, area.h) / 50))
  blurRegion(data, width, area.x, area.y, area.w, area.h, radius)
}
