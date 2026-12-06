export type WatermarkPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export type Size = { width: number; height: number }
export type Point = { x: number; y: number }

export type WatermarkLayout = Point & {
  width: number
  height: number
  alpha: number
}

export type WatermarkLayoutInput = {
  canvasWidth: number
  canvasHeight: number
  contentWidth: number
  contentHeight: number
  position: WatermarkPosition
  margin: number
  opacity: number
}

export const WATERMARK_POSITIONS: Array<{ id: WatermarkPosition; label: string }> = [
  { id: 'top-left', label: 'Слева сверху' },
  { id: 'top-center', label: 'Сверху' },
  { id: 'top-right', label: 'Справа сверху' },
  { id: 'middle-left', label: 'Слева' },
  { id: 'center', label: 'По центру' },
  { id: 'middle-right', label: 'Справа' },
  { id: 'bottom-left', label: 'Слева снизу' },
  { id: 'bottom-center', label: 'Снизу' },
  { id: 'bottom-right', label: 'Справа снизу' },
]

export function opacityToAlpha(opacity: number): number {
  const clamped = Math.min(1, Math.max(0, opacity))
  return Math.round(clamped * 255)
}

/** Картинка-знак занимает долю ширины холста, пропорции сохраняются. */
export function fitImageWatermark(
  naturalWidth: number,
  naturalHeight: number,
  canvasWidth: number,
  scale: number,
): Size {
  const safeScale = Math.min(0.5, Math.max(0.05, scale))
  const safeNaturalWidth = naturalWidth > 0 ? naturalWidth : 1
  const safeNaturalHeight = naturalHeight > 0 ? naturalHeight : 1
  const width = Math.max(1, Math.round(canvasWidth * safeScale))
  const height = Math.max(1, Math.round((width * safeNaturalHeight) / safeNaturalWidth))
  return { width, height }
}

export function anchorPosition(
  position: WatermarkPosition,
  canvasWidth: number,
  canvasHeight: number,
  contentWidth: number,
  contentHeight: number,
  margin: number,
): Point {
  const offset = Math.max(0, margin)
  const horizontal = position.endsWith('left')
    ? 'left'
    : position.endsWith('right')
      ? 'right'
      : 'center'
  const vertical = position.startsWith('top')
    ? 'top'
    : position.startsWith('bottom')
      ? 'bottom'
      : 'middle'

  const x =
    horizontal === 'left'
      ? offset
      : horizontal === 'right'
        ? canvasWidth - contentWidth - offset
        : (canvasWidth - contentWidth) / 2
  const y =
    vertical === 'top'
      ? offset
      : vertical === 'bottom'
        ? canvasHeight - contentHeight - offset
        : (canvasHeight - contentHeight) / 2

  return {
    x: Math.max(0, Math.round(x)),
    y: Math.max(0, Math.round(y)),
  }
}

export function layoutWatermark(input: WatermarkLayoutInput): WatermarkLayout {
  const point = anchorPosition(
    input.position,
    input.canvasWidth,
    input.canvasHeight,
    input.contentWidth,
    input.contentHeight,
    input.margin,
  )
  return {
    x: point.x,
    y: point.y,
    width: Math.max(0, Math.round(input.contentWidth)),
    height: Math.max(0, Math.round(input.contentHeight)),
    alpha: opacityToAlpha(input.opacity),
  }
}
