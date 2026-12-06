import { describe, expect, it } from 'vitest'
import { compareScreens, pixelPitchMm, screenPpi } from './ppi'

describe('screenPpi', () => {
  it('считает PPI по диагонали и разрешению', () => {
    expect(screenPpi({ diagonalIn: 24, widthPx: 1920, heightPx: 1080 })).toBeCloseTo(91.79, 2)
    expect(screenPpi({ diagonalIn: 27, widthPx: 2560, heightPx: 1440 })).toBeCloseTo(108.79, 2)
  })

  it('считает размер пикселя', () => {
    expect(pixelPitchMm({ diagonalIn: 24, widthPx: 1920, heightPx: 1080 })).toBeCloseTo(0.2767, 4)
  })

  it('не считает нулевые размеры', () => {
    expect(screenPpi({ diagonalIn: 0, widthPx: 1920, heightPx: 1080 })).toBeNaN()
  })
})

describe('compareScreens', () => {
  it('определяет более резкий экран и разницу', () => {
    const result = compareScreens(
      { diagonalIn: 24, widthPx: 1920, heightPx: 1080 },
      { diagonalIn: 27, widthPx: 2560, heightPx: 1440 },
    )
    expect(result.sharper).toBe('second')
    expect(result.differencePercent).toBeCloseTo(18.52, 1)
  })

  it('одинаковые экраны считает равными', () => {
    const screen = { diagonalIn: 24, widthPx: 1920, heightPx: 1080 }
    expect(compareScreens(screen, screen).sharper).toBe('equal')
  })
})
