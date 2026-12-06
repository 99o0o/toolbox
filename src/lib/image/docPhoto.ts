export type DocSizeId = '3x4' | '35x45' | '4x6' | '2x2in'

export type DocSize = {
  id: DocSizeId
  label: string
  widthMm: number
  heightMm: number
}

export type SheetOptions = {
  widthMm: number
  heightMm: number
  copies: number
  marginMm: number
  gapMm: number
  pageWidthMm?: number
  pageHeightMm?: number
}

export type SheetPosition = {
  xMm: number
  yMm: number
  page: number
}

export type SheetPlan = {
  pageWidthMm: number
  pageHeightMm: number
  columns: number
  rows: number
  perPage: number
  pages: number
  positions: SheetPosition[]
}

export const DOC_DPI = 300
export const DOC_SIZES: DocSize[] = [
  { id: '3x4', label: '3 × 4 см', widthMm: 30, heightMm: 40 },
  { id: '35x45', label: '3,5 × 4,5 см', widthMm: 35, heightMm: 45 },
  { id: '4x6', label: '4 × 6 см', widthMm: 40, heightMm: 60 },
  { id: '2x2in', label: '2 × 2 дюйма', widthMm: 50.8, heightMm: 50.8 },
]
export const A4 = { widthMm: 210, heightMm: 297 }

export function getDocSize(id: DocSizeId): DocSize {
  return DOC_SIZES.find((size) => size.id === id) ?? DOC_SIZES[1]
}

export function mmToPx(mm: number, dpi = DOC_DPI): number {
  return Math.max(1, Math.round((mm / 25.4) * dpi))
}

export function mmToPt(mm: number): number {
  return (mm / 25.4) * 72
}

export function photoPixels(size: DocSize, dpi = DOC_DPI): { width: number; height: number } {
  return { width: mmToPx(size.widthMm, dpi), height: mmToPx(size.heightMm, dpi) }
}

/** Сетка копий на листе: поля по краям и промежутки между фото. */
export function planSheet(options: SheetOptions): SheetPlan {
  const pageWidthMm = options.pageWidthMm ?? A4.widthMm
  const pageHeightMm = options.pageHeightMm ?? A4.heightMm
  const marginMm = Math.max(0, options.marginMm)
  const gapMm = Math.max(0, options.gapMm)
  const copies = Math.max(1, Math.floor(options.copies) || 1)
  const usableWidth = Math.max(0, pageWidthMm - marginMm * 2)
  const usableHeight = Math.max(0, pageHeightMm - marginMm * 2)

  const columns = Math.max(
    0,
    Math.floor((usableWidth + gapMm) / (Math.max(1, options.widthMm) + gapMm)),
  )
  const rows = Math.max(
    0,
    Math.floor((usableHeight + gapMm) / (Math.max(1, options.heightMm) + gapMm)),
  )
  const perPage = columns * rows
  const pages = perPage > 0 ? Math.ceil(copies / perPage) : 0
  const positions: SheetPosition[] = []

  for (let index = 0; index < copies && perPage > 0; index += 1) {
    const page = Math.floor(index / perPage)
    const slot = index % perPage
    const column = slot % columns
    const row = Math.floor(slot / columns)
    positions.push({
      xMm: marginMm + column * (options.widthMm + gapMm),
      yMm: marginMm + row * (options.heightMm + gapMm),
      page,
    })
  }

  return { pageWidthMm, pageHeightMm, columns, rows, perPage, pages, positions }
}
