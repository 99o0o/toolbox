import { describe, expect, it } from 'vitest'
import {
  WATERMARK_POSITIONS,
  anchorPosition,
  fitImageWatermark,
  layoutWatermark,
  opacityToAlpha,
  type WatermarkPosition,
} from './watermark'

describe('anchorPosition', () => {
  const cases: Array<[WatermarkPosition, number, number]> = [
    ['top-left', 20, 20],
    ['top-center', 450, 20],
    ['top-right', 880, 20],
    ['middle-left', 20, 225],
    ['center', 450, 225],
    ['middle-right', 880, 225],
    ['bottom-left', 20, 430],
    ['bottom-center', 450, 430],
    ['bottom-right', 880, 430],
  ]

  it.each(cases)('%s встаёт на своё место', (position, x, y) => {
    expect(anchorPosition(position, 1000, 500, 100, 50, 20)).toEqual({ x, y })
  })

  it('без отступа прижимает к краю', () => {
    expect(anchorPosition('top-left', 1000, 500, 100, 50, 0)).toEqual({ x: 0, y: 0 })
    expect(anchorPosition('bottom-right', 1000, 500, 100, 50, 0)).toEqual({ x: 900, y: 450 })
  })

  it('не уводит знак за левый верхний угол', () => {
    expect(anchorPosition('bottom-right', 100, 100, 200, 200, 10)).toEqual({ x: 0, y: 0 })
  })

  it('описывает все девять позиций', () => {
    expect(WATERMARK_POSITIONS).toHaveLength(9)
    expect(new Set(WATERMARK_POSITIONS.map((item) => item.id)).size).toBe(9)
  })
})

describe('fitImageWatermark', () => {
  it('масштабирует по ширине холста и держит пропорции', () => {
    expect(fitImageWatermark(200, 100, 1000, 0.2)).toEqual({ width: 200, height: 100 })
    expect(fitImageWatermark(400, 200, 1000, 0.3)).toEqual({ width: 300, height: 150 })
  })

  it('ограничивает масштаб 5…50%', () => {
    expect(fitImageWatermark(100, 100, 1000, 0)).toEqual({ width: 50, height: 50 })
    expect(fitImageWatermark(100, 100, 1000, 1)).toEqual({ width: 500, height: 500 })
  })
})

describe('opacityToAlpha', () => {
  it('переводит прозрачность в 0…255', () => {
    expect(opacityToAlpha(0)).toBe(0)
    expect(opacityToAlpha(1)).toBe(255)
    expect(opacityToAlpha(0.5)).toBe(128)
    expect(opacityToAlpha(-1)).toBe(0)
    expect(opacityToAlpha(2)).toBe(255)
  })
})

describe('layoutWatermark', () => {
  it('собирает позицию, размер и прозрачность', () => {
    expect(
      layoutWatermark({
        canvasWidth: 800,
        canvasHeight: 600,
        contentWidth: 200,
        contentHeight: 100,
        position: 'bottom-right',
        margin: 30,
        opacity: 0.5,
      }),
    ).toEqual({ x: 570, y: 470, width: 200, height: 100, alpha: 128 })
  })
})
