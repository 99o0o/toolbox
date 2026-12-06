import { describe, expect, it } from 'vitest'
import {
  MAX_COLOR_DISTANCE,
  colorDistance,
  hexToRgb,
  replaceColor,
  rgbToHex,
  toleranceToDistance,
} from './replace'

const RED = { r: 255, g: 0, b: 0 }
const BLUE = { r: 0, g: 0, b: 255 }

describe('colorDistance', () => {
  it('считает евклидово расстояние', () => {
    expect(colorDistance({ r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 0 })).toBe(0)
    expect(colorDistance({ r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 10 })).toBe(10)
    expect(colorDistance({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(
      MAX_COLOR_DISTANCE,
      6,
    )
  })
})

describe('toleranceToDistance', () => {
  it('растягивает 0…100 на диагональ и ограничивает', () => {
    expect(toleranceToDistance(0)).toBe(0)
    expect(toleranceToDistance(50)).toBeCloseTo(MAX_COLOR_DISTANCE / 2, 6)
    expect(toleranceToDistance(100)).toBeCloseTo(MAX_COLOR_DISTANCE, 6)
    expect(toleranceToDistance(-10)).toBe(0)
    expect(toleranceToDistance(150)).toBeCloseTo(MAX_COLOR_DISTANCE, 6)
  })
})

describe('replaceColor', () => {
  it('при tolerance 0 меняет только точное совпадение', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 255, 250, 0, 0, 255])
    const count = replaceColor(data, { target: RED, replacement: BLUE, tolerance: 0 })
    expect(count).toBe(1)
    expect(Array.from(data)).toEqual([0, 0, 255, 255, 250, 0, 0, 255])
  })

  it('попадает и промахивается по границе tolerance', () => {
    const make = () => new Uint8ClampedArray([10, 0, 0, 255])
    expect(replaceColor(make(), { target: { r: 0, g: 0, b: 0 }, replacement: BLUE, tolerance: 3 }))
      .toBe(1)
    expect(replaceColor(make(), { target: { r: 0, g: 0, b: 0 }, replacement: BLUE, tolerance: 2 }))
      .toBe(0)
  })

  it('пропускает полностью прозрачные пиксели', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 0, 255, 0, 0, 128])
    const count = replaceColor(data, { target: RED, replacement: BLUE, tolerance: 0 })
    expect(count).toBe(1)
    expect(Array.from(data)).toEqual([255, 0, 0, 0, 0, 0, 255, 128])
  })

  it('при tolerance 100 заменяет все непрозрачные', () => {
    const data = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 1, 2, 3, 0])
    expect(replaceColor(data, { target: RED, replacement: BLUE, tolerance: 100 })).toBe(2)
  })
})

describe('hex', () => {
  it('разбирает и собирает HEX', () => {
    expect(hexToRgb('#3CB371')).toEqual({ r: 60, g: 179, b: 113 })
    expect(hexToRgb('3cb371')).toEqual({ r: 60, g: 179, b: 113 })
    expect(hexToRgb('#fff')).toBeNull()
    expect(hexToRgb('не цвет')).toBeNull()
    expect(rgbToHex({ r: 60, g: 179, b: 113 })).toBe('#3cb371')
    expect(rgbToHex({ r: 300, g: -5, b: 0 })).toBe('#ff0000')
  })
})
