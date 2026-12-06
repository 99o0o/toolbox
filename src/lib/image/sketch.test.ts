import { describe, expect, it } from 'vitest'
import {
  EMPTY_HISTORY,
  addPoint,
  clampPoint,
  clearHistory,
  commitStroke,
  redo,
  undo,
  type SketchStroke,
} from './sketch'

function stroke(points: Array<{ x: number; y: number }> = []): SketchStroke {
  return { points, color: '#000000', width: 4, tool: 'brush' }
}

describe('clampPoint', () => {
  it('оставляет точку внутри холста', () => {
    expect(clampPoint({ x: 50, y: 60 }, 100, 80)).toEqual({ x: 50, y: 60 })
  })

  it('обрезает отрицательные и слишком большие координаты', () => {
    expect(clampPoint({ x: -10, y: 200 }, 100, 80)).toEqual({ x: 0, y: 80 })
    expect(clampPoint({ x: 500, y: -5 }, 100, 80)).toEqual({ x: 100, y: 0 })
  })

  it('не ломается на нулевом холсте', () => {
    expect(clampPoint({ x: 10, y: 10 }, 0, 0)).toEqual({ x: 0, y: 0 })
  })
})

describe('addPoint', () => {
  it('добавляет точку и не меняет исходный штрих', () => {
    const original = stroke()
    const next = addPoint(original, { x: 10, y: 20 }, 100, 100)
    expect(original.points).toEqual([])
    expect(next.points).toEqual([{ x: 10, y: 20 }])
  })

  it('ограничивает координаты границами холста', () => {
    const next = addPoint(stroke(), { x: -4, y: 300 }, 120, 90)
    expect(next.points[0]).toEqual({ x: 0, y: 90 })
  })

  it('пропускает точку, совпадающую с последней', () => {
    const first = addPoint(stroke(), { x: 5, y: 5 }, 100, 100)
    expect(addPoint(first, { x: 5, y: 5 }, 100, 100)).toBe(first)
  })
})

describe('история', () => {
  const a = stroke([{ x: 1, y: 1 }])
  const b = stroke([{ x: 2, y: 2 }])

  it('добавляет штрих и очищает повтор', () => {
    const withUndo = undo(commitStroke(commitStroke(EMPTY_HISTORY, a), b))
    expect(withUndo.done).toEqual([a])
    expect(withUndo.undone).toEqual([b])
    expect(commitStroke(withUndo, a).undone).toEqual([])
  })

  it('undo и redo возвращают штрихи по порядку', () => {
    const history = commitStroke(commitStroke(EMPTY_HISTORY, a), b)
    const back = undo(history)
    expect(back.done).toEqual([a])
    expect(back.undone).toEqual([b])
    const forward = redo(back)
    expect(forward.done).toEqual([a, b])
    expect(forward.undone).toEqual([])
  })

  it('пустые undo и redo ничего не меняют', () => {
    expect(undo(EMPTY_HISTORY)).toBe(EMPTY_HISTORY)
    expect(redo(EMPTY_HISTORY)).toBe(EMPTY_HISTORY)
  })

  it('не добавляет штрих без точек', () => {
    expect(commitStroke(EMPTY_HISTORY, stroke())).toBe(EMPTY_HISTORY)
  })

  it('очистка сбрасывает всё', () => {
    const history = undo(commitStroke(EMPTY_HISTORY, a))
    expect(clearHistory()).toEqual({ done: [], undone: [] })
    expect(history.done).toEqual([])
  })
})
