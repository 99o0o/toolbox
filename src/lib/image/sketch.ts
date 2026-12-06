export type SketchTool = 'brush' | 'eraser'

export type SketchPoint = { x: number; y: number }

export type SketchStroke = {
  points: SketchPoint[]
  color: string
  width: number
  tool: SketchTool
}

export type SketchHistory = {
  done: SketchStroke[]
  undone: SketchStroke[]
}

export const EMPTY_HISTORY: SketchHistory = { done: [], undone: [] }

export function clampPoint(point: SketchPoint, width: number, height: number): SketchPoint {
  const maxX = Math.max(0, width)
  const maxY = Math.max(0, height)
  return {
    x: Math.min(maxX, Math.max(0, point.x)),
    y: Math.min(maxY, Math.max(0, point.y)),
  }
}

/** Добавляет точку к штриху, обрезая координаты по холсту и пропуская повторы. */
export function addPoint(
  stroke: SketchStroke,
  point: SketchPoint,
  width: number,
  height: number,
): SketchStroke {
  const next = clampPoint(point, width, height)
  const last = stroke.points[stroke.points.length - 1]
  if (last && last.x === next.x && last.y === next.y) return stroke
  return { ...stroke, points: [...stroke.points, next] }
}

export function commitStroke(history: SketchHistory, stroke: SketchStroke): SketchHistory {
  if (!stroke.points.length) return history
  return { done: [...history.done, stroke], undone: [] }
}

export function undo(history: SketchHistory): SketchHistory {
  if (!history.done.length) return history
  const done = history.done.slice(0, -1)
  const last = history.done[history.done.length - 1]
  return { done, undone: [...history.undone, last] }
}

export function redo(history: SketchHistory): SketchHistory {
  if (!history.undone.length) return history
  const undone = history.undone.slice(0, -1)
  const last = history.undone[history.undone.length - 1]
  return { done: [...history.done, last], undone }
}

export function clearHistory(): SketchHistory {
  return { done: [], undone: [] }
}
