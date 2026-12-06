import { describe, expect, it } from 'vitest'
import {
  COLLAGE_GRIDS,
  assignCells,
  cellCount,
  cellRects,
  collageCanvasSize,
  getGrid,
  placeInCell,
} from './collage'

describe('COLLAGE_GRIDS', () => {
  it('содержит все шесть сеток без повторов', () => {
    expect(COLLAGE_GRIDS.map((grid) => grid.id)).toEqual([
      '1x2',
      '2x1',
      '2x2',
      '3x2',
      '2x3',
      '3x3',
    ])
  })

  it.each(COLLAGE_GRIDS)('$label даёт $cols×$rows ячеек', (grid) => {
    expect(cellCount(grid)).toBe(grid.cols * grid.rows)
    expect(cellRects(grid, 1000, 1000, 0)).toHaveLength(grid.cols * grid.rows)
  })

  it('неизвестная сетка заменяется первой', () => {
    expect(getGrid('nope' as never).id).toBe('1x2')
  })
})

describe('cellRects', () => {
  it('без промежутка делит холст ровно', () => {
    const rects = cellRects(getGrid('2x2'), 100, 100, 0)
    expect(rects).toEqual([
      { x: 0, y: 0, width: 50, height: 50 },
      { x: 50, y: 0, width: 50, height: 50 },
      { x: 0, y: 50, width: 50, height: 50 },
      { x: 50, y: 50, width: 50, height: 50 },
    ])
  })

  it('промежуток уменьшает ячейки и раздвигает их', () => {
    const rects = cellRects(getGrid('2x2'), 100, 100, 10)
    expect(rects[0]).toEqual({ x: 0, y: 0, width: 45, height: 45 })
    expect(rects[1]).toEqual({ x: 55, y: 0, width: 45, height: 45 })
    expect(rects[3]).toEqual({ x: 55, y: 55, width: 45, height: 45 })
  })

  it('1×2 — один столбец и две строки', () => {
    const rects = cellRects(getGrid('1x2'), 200, 100, 0)
    expect(rects).toHaveLength(2)
    expect(rects[0]).toEqual({ x: 0, y: 0, width: 200, height: 50 })
    expect(rects[1]).toEqual({ x: 0, y: 50, width: 200, height: 50 })
  })

  it('3×3 с промежутком не выходит за холст', () => {
    const rects = cellRects(getGrid('3x3'), 300, 300, 6)
    const last = rects[rects.length - 1]
    expect(last.x + last.width).toBeCloseTo(300)
    expect(last.y + last.height).toBeCloseTo(300)
  })

  it('отрицательный промежуток считается нулём', () => {
    expect(cellRects(getGrid('2x1'), 100, 100, -20)[1].x).toBe(50)
  })
})

describe('collageCanvasSize', () => {
  it('складывает ячейки и промежутки', () => {
    expect(collageCanvasSize(getGrid('3x2'), 100, 10)).toEqual({ width: 320, height: 210 })
  })
})

describe('placeInCell', () => {
  const cell = { x: 10, y: 20, width: 200, height: 100 }

  it('fit вписывает широкое фото и центрирует по вертикали', () => {
    expect(placeInCell(400, 100, cell, 'fit')).toEqual({
      sx: 0,
      sy: 0,
      sw: 400,
      sh: 100,
      dx: 10,
      dy: 45,
      dw: 200,
      dh: 50,
    })
  })

  it('fill обрезает широкое фото по центру', () => {
    const placement = placeInCell(400, 100, cell, 'fill')
    expect(placement.dx).toBe(10)
    expect(placement.dy).toBe(20)
    expect(placement.dw).toBe(200)
    expect(placement.dh).toBe(100)
    expect(placement.sx).toBe(100)
    expect(placement.sy).toBe(0)
    expect(placement.sw).toBe(200)
    expect(placement.sh).toBe(100)
  })
})

describe('assignCells', () => {
  it('сохраняет порядок и оставляет пустые ячейки', () => {
    expect(assignCells(['a', 'b'], 4)).toEqual(['a', 'b', null, null])
  })

  it('обрезает лишние фото', () => {
    expect(assignCells(['a', 'b', 'c'], 2)).toEqual(['a', 'b'])
  })

  it('пустой список даёт только пустые ячейки', () => {
    expect(assignCells([], 2)).toEqual([null, null])
  })
})
