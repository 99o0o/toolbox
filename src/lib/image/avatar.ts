export type AvatarMode = 'circle' | 'square' | 'wide'

export type AvatarSize = {
  width: number
  height: number
}

export type CropRect = {
  sx: number
  sy: number
  sw: number
  sh: number
}

export const AVATAR_SIZES = [512, 1024] as const
export const WIDE_SIZE: AvatarSize = { width: 1500, height: 500 }
export const MIN_ZOOM = 1
export const MAX_ZOOM = 4

export function frameAspect(mode: AvatarMode): number {
  return mode === 'wide' ? WIDE_SIZE.width / WIDE_SIZE.height : 1
}

export function outputSize(mode: AvatarMode, squareSize: number): AvatarSize {
  if (mode === 'wide') return { ...WIDE_SIZE }
  const side = AVATAR_SIZES.includes(squareSize as (typeof AVATAR_SIZES)[number])
    ? squareSize
    : AVATAR_SIZES[0]
  return { width: side, height: side }
}

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return MIN_ZOOM
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

export function clampOffset(offset: number): number {
  if (!Number.isFinite(offset)) return 0
  return Math.min(1, Math.max(-1, offset))
}

/**
 * Кадр максимального размера с нужным соотношением сторон по центру фото.
 * Для квадрата это квадрат по короткой стороне.
 */
export function baseFrame(
  imageWidth: number,
  imageHeight: number,
  aspect: number,
): { x: number; y: number; width: number; height: number } {
  const safeWidth = Math.max(1, imageWidth)
  const safeHeight = Math.max(1, imageHeight)
  const safeAspect = aspect > 0 && Number.isFinite(aspect) ? aspect : 1
  const imageAspect = safeWidth / safeHeight

  const width = imageAspect > safeAspect ? safeHeight * safeAspect : safeWidth
  const height = imageAspect > safeAspect ? safeHeight : safeWidth / safeAspect
  return {
    x: (safeWidth - width) / 2,
    y: (safeHeight - height) / 2,
    width,
    height,
  }
}

/**
 * Область источника для кадра: зум уменьшает видимую часть, сдвиг −1…1
 * двигает её в пределах свободного места. За границы фото не выходит.
 */
export function frameCrop(
  imageWidth: number,
  imageHeight: number,
  aspect: number,
  zoom: number,
  offsetX: number,
  offsetY: number,
): CropRect {
  const frame = baseFrame(imageWidth, imageHeight, aspect)
  const safeZoom = clampZoom(zoom)
  const sw = frame.width / safeZoom
  const sh = frame.height / safeZoom
  const slackX = Math.max(0, (Math.max(1, imageWidth) - sw) / 2)
  const slackY = Math.max(0, (Math.max(1, imageHeight) - sh) / 2)
  return {
    sx: frame.x + (frame.width - sw) / 2 + clampOffset(offsetX) * slackX,
    sy: frame.y + (frame.height - sh) / 2 + clampOffset(offsetY) * slackY,
    sw,
    sh,
  }
}

export function circleGeometry(width: number, height: number): {
  cx: number
  cy: number
  r: number
} {
  return {
    cx: width / 2,
    cy: height / 2,
    r: Math.min(width, height) / 2,
  }
}
