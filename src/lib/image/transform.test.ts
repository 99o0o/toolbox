import { describe, expect, it } from 'vitest'
import {
  clampCrop,
  cropFromPoints,
  fitCrop,
  outputSize,
  rotatedSize,
  transformedSize,
} from './transform'

describe('rotatedSize', () => {
  it('без поворота сохраняет размеры', () => {
    expect(rotatedSize(100, 50, 0)).toEqual({ width: 100, height: 50 })
  })

  it('на 90° меняет стороны', () => {
    expect(rotatedSize(100, 50, 90)).toEqual({ width: 50, height: 100 })
  })

  it('на 45° расширяет холст', () => {
    const size = rotatedSize(100, 50, 45)
    expect(size.width).toBe(107)
    expect(size.height).toBe(107)
  })
})

describe('transformedSize', () => {
  it('учитывает четверть оборота и точный угол', () => {
    expect(
      transformedSize(4000, 3000, { quarter: 1, flipH: false, flipV: false, angle: 0 }),
    ).toEqual({ width: 3000, height: 4000 })
    expect(
      transformedSize(4000, 3000, { quarter: 0, flipH: false, flipV: false, angle: 90 }),
    ).toEqual({ width: 3000, height: 4000 })
  })
})

describe('fitCrop', () => {
  it('свободный кадр занимает всё поле', () => {
    expect(fitCrop(null)).toEqual({ x: 0, y: 0, w: 1, h: 1 })
  })

  it('квадрат вписывается в центр', () => {
    expect(fitCrop(1)).toEqual({ x: 0, y: 0, w: 1, h: 1 })
  })

  it('16:9 вписывается по ширине', () => {
    const crop = fitCrop(16 / 9)
    expect(crop.w).toBe(1)
    expect(crop.h).toBeCloseTo(0.5625, 6)
    expect(crop.y).toBeCloseTo(0.21875, 6)
  })

  it('квадрат на портретной картинке режет по ширине', () => {
    const crop = fitCrop(1, 0.75)
    expect(crop.w).toBe(1)
    expect(crop.h).toBeCloseTo(0.75, 6)
    expect(crop.y).toBeCloseTo(0.125, 6)
  })

  it('9:16 вписывается по высоте', () => {
    const crop = fitCrop(9 / 16)
    expect(crop.h).toBe(1)
    expect(crop.w).toBeCloseTo(0.5625, 6)
    expect(crop.x).toBeCloseTo(0.21875, 6)
  })
})

describe('cropFromPoints', () => {
  it('строит прямоугольник из двух точек', () => {
    expect(cropFromPoints(0.1, 0.1, 0.6, 0.5, null)).toEqual({
      x: 0.1,
      y: 0.1,
      w: 0.5,
      h: 0.4,
    })
  })

  it('подгоняет под пропорции', () => {
    const crop = cropFromPoints(0.1, 0.1, 0.6, 0.5, 1)
    expect(crop.w).toBeCloseTo(0.4, 6)
    expect(crop.h).toBeCloseTo(0.4, 6)
  })

  it('учитывает пропорции картинки при кадрировании', () => {
    const crop = cropFromPoints(0.1, 0.1, 0.5, 0.5, 1, 0.75)
    expect(crop.w).toBeCloseTo(0.4, 6)
    expect(crop.h).toBeCloseTo(0.3, 6)
  })

  it('не выходит за границы', () => {
    const crop = clampCrop({ x: 0.9, y: 0.9, w: 0.5, h: 0.5 })
    expect(crop.x + crop.w).toBeLessThanOrEqual(1)
    expect(crop.y + crop.h).toBeLessThanOrEqual(1)
  })
})

describe('outputSize', () => {
  it('считает размер кадра в пикселях', () => {
    expect(outputSize({ x: 0.25, y: 0.1, w: 0.5, h: 0.8 }, { width: 4000, height: 3000 })).toEqual({
      width: 2000,
      height: 2400,
    })
  })
})
