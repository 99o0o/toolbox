export type CollageGridId = '1x2' | '2x1' | '2x2' | '3x2' | '2x3' | '3x3'

export type CollageGrid = {
  id: CollageGridId
  label: string
  cols: number
  rows: number
}

export type Rect = { x: number; y: number; width: number; height: number }
export type FitMode = 'fit' | 'fill'

export type Placement = {
  sx: number
  sy: number
  sw: number
  sh: number
  dx: number
  dy: number
  dw: number
  dh: number
}

export const COLLAGE_GRIDS: CollageGrid[] = [
  { id: '1x2', label: '1×2', cols: 1, rows: 2 },
  { id: '2x1', label: '2×1', cols: 2, rows: 1 },
  { id: '2x2', label: '2×2', cols: 2, rows: 2 },
  { id: '3x2', label: '3×2', cols: 3, rows: 2 },
  { id: '2x3', label: '2×3', cols: 2, rows: 3 },
  { id: '3x3', label: '3×3', cols: 3, rows: 3 },
]

export function getGrid(id: CollageGridId): CollageGrid {
  return COLLAGE_GRIDS.find((grid) => grid.id === id) ?? COLLAGE_GRIDS[0]
}

export function cellCount(grid: CollageGrid): number {
  return grid.cols * grid.rows
}

export function collageCanvasSize(grid: CollageGrid, cellSize: number, gap: number): {
  width: number
  height: number
} {
  const safeCell = Math.max(1, cellSize)
  const safeGap = Math.max(0, gap)
  return {
    width: grid.cols * safeCell + (grid.cols - 1) * safeGap,
    height: grid.rows * safeCell + (grid.rows - 1) * safeGap,
  }
}

/** Промежуток вычитается из общей ширины и высоты, поэтому ячейки уменьшаются. */
export function cellRects(grid: CollageGrid, width: number, height: number, gap: number): Rect[] {
  const safeGap = Math.max(0, gap)
  const cellWidth = Math.max(1, (width - safeGap * (grid.cols - 1)) / grid.cols)
  const cellHeight = Math.max(1, (height - safeGap * (grid.rows - 1)) / grid.rows)
  const rects: Rect[] = []
  for (let row = 0; row < grid.rows; row += 1) {
    for (let col = 0; col < grid.cols; col += 1) {
      rects.push({
        x: col * (cellWidth + safeGap),
        y: row * (cellHeight + safeGap),
        width: cellWidth,
        height: cellHeight,
      })
    }
  }
  return rects
}

/**
 * fit — фото целиком, поля заполняет фон; fill — фото закрывает ячейку, лишнее обрезается.
 * Возвращает область источника и область назначения для drawImage.
 */
export function placeInCell(
  sourceWidth: number,
  sourceHeight: number,
  cell: Rect,
  mode: FitMode,
): Placement {
  const sw = Math.max(1, sourceWidth)
  const sh = Math.max(1, sourceHeight)
  if (mode === 'fit') {
    const scale = Math.min(cell.width / sw, cell.height / sh)
    const dw = sw * scale
    const dh = sh * scale
    return {
      sx: 0,
      sy: 0,
      sw,
      sh,
      dx: cell.x + (cell.width - dw) / 2,
      dy: cell.y + (cell.height - dh) / 2,
      dw,
      dh,
    }
  }

  const scale = Math.max(cell.width / sw, cell.height / sh)
  const cropW = cell.width / scale
  const cropH = cell.height / scale
  return {
    sx: (sw - cropW) / 2,
    sy: (sh - cropH) / 2,
    sw: cropW,
    sh: cropH,
    dx: cell.x,
    dy: cell.y,
    dw: cell.width,
    dh: cell.height,
  }
}

/** Раскладывает фото по ячейкам по порядку, лишние ячейки остаются пустыми. */
export function assignCells<T>(items: T[], cells: number): Array<T | null> {
  return Array.from({ length: Math.max(0, cells) }, (_, index) => items[index] ?? null)
}
