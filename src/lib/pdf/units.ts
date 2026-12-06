export const PT_PER_MM = 72 / 25.4
export const A4_MM = { width: 210, height: 297 }
const CSS_DPI = 96
const MAX_MARGIN_MM = 50

export type PageSize = 'a4' | 'auto'
export type Orientation = 'auto' | 'portrait' | 'landscape'
export type Fit = 'contain' | 'cover' | 'stretch'

export type PhotoPageOptions = {
  size: PageSize
  orientation: Orientation
  marginMm: number
  fit: Fit
}

export type Box = { width: number; height: number }
export type Rect = { x: number; y: number; width: number; height: number }
export type Crop = { x: number; y: number; width: number; height: number }

export type PhotoPlan = {
  page: Box
  rect: Rect
  crop?: Crop
}

export function mmToPt(mm: number): number {
  return mm * PT_PER_MM
}

export function ptToMm(pt: number): number {
  return pt / PT_PER_MM
}

export function normalizeMargin(mm: number): number {
  if (!Number.isFinite(mm)) return 0
  return Math.min(MAX_MARGIN_MM, Math.max(0, mm))
}

export function pageBox(imageWidth: number, imageHeight: number, options: PhotoPageOptions): Box {
  if (!(imageWidth > 0) || !(imageHeight > 0)) {
    throw new Error('Нулевой размер изображения')
  }
  if (options.size === 'auto') {
    return {
      width: (imageWidth * 72) / CSS_DPI,
      height: (imageHeight * 72) / CSS_DPI,
    }
  }
  const portrait = { width: mmToPt(A4_MM.width), height: mmToPt(A4_MM.height) }
  const landscape = { width: portrait.height, height: portrait.width }
  if (options.orientation === 'portrait') return portrait
  if (options.orientation === 'landscape') return landscape
  return imageWidth > imageHeight ? landscape : portrait
}

export function fitRect(
  imageWidth: number,
  imageHeight: number,
  page: Box,
  marginMm: number,
  fit: Fit,
): Rect {
  const margin = mmToPt(normalizeMargin(marginMm))
  const availWidth = Math.max(1, page.width - margin * 2)
  const availHeight = Math.max(1, page.height - margin * 2)
  if (fit === 'stretch') {
    return { x: margin, y: margin, width: availWidth, height: availHeight }
  }
  const scale =
    fit === 'cover'
      ? Math.max(availWidth / imageWidth, availHeight / imageHeight)
      : Math.min(availWidth / imageWidth, availHeight / imageHeight)
  const width = imageWidth * scale
  const height = imageHeight * scale
  return {
    x: margin + (availWidth - width) / 2,
    y: margin + (availHeight - height) / 2,
    width,
    height,
  }
}

/** Центральная часть исходника с пропорциями целевой области. */
export function coverCrop(
  imageWidth: number,
  imageHeight: number,
  targetWidth: number,
  targetHeight: number,
): Crop {
  const targetRatio = targetWidth / targetHeight
  const imageRatio = imageWidth / imageHeight
  if (imageRatio > targetRatio) {
    const width = imageHeight * targetRatio
    return { x: (imageWidth - width) / 2, y: 0, width, height: imageHeight }
  }
  const height = imageWidth / targetRatio
  return { x: 0, y: (imageHeight - height) / 2, width: imageWidth, height }
}

export function planPhotoPage(
  imageWidth: number,
  imageHeight: number,
  options: PhotoPageOptions,
): PhotoPlan {
  const page = pageBox(imageWidth, imageHeight, options)
  if (options.fit !== 'cover') {
    return { page, rect: fitRect(imageWidth, imageHeight, page, options.marginMm, options.fit) }
  }
  const margin = mmToPt(normalizeMargin(options.marginMm))
  const availWidth = Math.max(1, page.width - margin * 2)
  const availHeight = Math.max(1, page.height - margin * 2)
  return {
    page,
    rect: { x: margin, y: margin, width: availWidth, height: availHeight },
    crop: coverCrop(imageWidth, imageHeight, availWidth, availHeight),
  }
}
