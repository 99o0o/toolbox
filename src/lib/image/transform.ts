export type Quarter = 0 | 1 | 2 | 3

export type Transform = {
  quarter: Quarter
  flipH: boolean
  flipV: boolean
  angle: number
}

export type Crop = { x: number; y: number; w: number; h: number }
export type Size = { width: number; height: number }

export const DEFAULT_TRANSFORM: Transform = {
  quarter: 0,
  flipH: false,
  flipV: false,
  angle: 0,
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function safeCeil(value: number): number {
  return Math.ceil(Math.round(value * 1e6) / 1e6)
}

export function rotatedSize(width: number, height: number, angle: number): Size {
  if (angle === 0) return { width, height }
  const radians = (angle * Math.PI) / 180
  return {
    width: safeCeil(Math.abs(width * Math.cos(radians)) + Math.abs(height * Math.sin(radians))),
    height: safeCeil(Math.abs(width * Math.sin(radians)) + Math.abs(height * Math.cos(radians))),
  }
}

export function transformedSize(width: number, height: number, transform: Transform): Size {
  const quarterWidth = transform.quarter % 2 === 0 ? width : height
  const quarterHeight = transform.quarter % 2 === 0 ? height : width
  return rotatedSize(quarterWidth, quarterHeight, transform.angle)
}

export function fitCrop(aspect: number | null, imageAspect = 1): Crop {
  if (!aspect || !Number.isFinite(aspect) || aspect <= 0) {
    return { x: 0, y: 0, w: 1, h: 1 }
  }
  const safeImageAspect = imageAspect > 0 ? imageAspect : 1
  const normalized = aspect / safeImageAspect
  const w = normalized >= 1 ? 1 : normalized
  const h = normalized >= 1 ? 1 / normalized : 1
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h }
}

export function clampCrop(crop: Crop): Crop {
  const w = clamp(crop.w, 0.01, 1)
  const h = clamp(crop.h, 0.01, 1)
  return {
    x: clamp(crop.x, 0, 1 - w),
    y: clamp(crop.y, 0, 1 - h),
    w,
    h,
  }
}

export function cropFromPoints(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  aspect: number | null,
  imageAspect = 1,
): Crop {
  let x = clamp(Math.min(ax, bx), 0, 1)
  let y = clamp(Math.min(ay, by), 0, 1)
  let w = clamp(Math.abs(bx - ax), 0, 1 - x)
  let h = clamp(Math.abs(by - ay), 0, 1 - y)

  if (aspect && Number.isFinite(aspect) && aspect > 0) {
    const normalizedAspect = aspect / (imageAspect > 0 ? imageAspect : 1)
    if (w / h > normalizedAspect) w = h * normalizedAspect
    else h = w / normalizedAspect
    if (x + w > 1) x = 1 - w
    if (y + h > 1) y = 1 - h
  }

  return clampCrop({
    x,
    y,
    w: Math.max(w, 0.02),
    h: Math.max(h, 0.02),
  })
}

export function outputSize(crop: Crop, transformed: Size): Size {
  return {
    width: Math.max(1, Math.round(crop.w * transformed.width)),
    height: Math.max(1, Math.round(crop.h * transformed.height)),
  }
}

export function drawTransformed(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  transform: Transform,
): HTMLCanvasElement {
  const quarter = document.createElement('canvas')
  quarter.width = transform.quarter % 2 === 0 ? sourceWidth : sourceHeight
  quarter.height = transform.quarter % 2 === 0 ? sourceHeight : sourceWidth
  const quarterContext = quarter.getContext('2d')
  if (!quarterContext) throw new Error('Canvas недоступен')

  if (transform.quarter === 0) {
    quarterContext.drawImage(source, 0, 0, sourceWidth, sourceHeight)
  } else if (transform.quarter === 1) {
    quarterContext.translate(sourceHeight, 0)
    quarterContext.rotate(Math.PI / 2)
    quarterContext.drawImage(source, 0, 0, sourceWidth, sourceHeight)
  } else if (transform.quarter === 2) {
    quarterContext.translate(sourceWidth, sourceHeight)
    quarterContext.rotate(Math.PI)
    quarterContext.drawImage(source, 0, 0, sourceWidth, sourceHeight)
  } else {
    quarterContext.translate(0, sourceWidth)
    quarterContext.rotate(-Math.PI / 2)
    quarterContext.drawImage(source, 0, 0, sourceWidth, sourceHeight)
  }

  if (transform.angle === 0 && !transform.flipH && !transform.flipV) return quarter

  const size = rotatedSize(quarter.width, quarter.height, transform.angle)
  const out = document.createElement('canvas')
  out.width = size.width
  out.height = size.height
  const context = out.getContext('2d')
  if (!context) throw new Error('Canvas недоступен')

  context.translate(size.width / 2, size.height / 2)
  context.scale(transform.flipH ? -1 : 1, transform.flipV ? -1 : 1)
  context.rotate((transform.angle * Math.PI) / 180)
  context.drawImage(quarter, -quarter.width / 2, -quarter.height / 2)
  quarter.width = 0
  return out
}

export function cropToCanvas(
  transformed: HTMLCanvasElement,
  crop: Crop,
  width: number,
  height: number,
  circle: boolean,
): HTMLCanvasElement {
  const out = document.createElement('canvas')
  out.width = Math.max(1, Math.round(width))
  out.height = Math.max(1, Math.round(height))
  const context = out.getContext('2d')
  if (!context) throw new Error('Canvas недоступен')

  context.imageSmoothingQuality = 'high'
  if (circle) {
    context.beginPath()
    context.arc(out.width / 2, out.height / 2, Math.min(out.width, out.height) / 2, 0, Math.PI * 2)
    context.clip()
  }

  const safe = clampCrop(crop)
  context.drawImage(
    transformed,
    safe.x * transformed.width,
    safe.y * transformed.height,
    safe.w * transformed.width,
    safe.h * transformed.height,
    0,
    0,
    out.width,
    out.height,
  )
  return out
}
