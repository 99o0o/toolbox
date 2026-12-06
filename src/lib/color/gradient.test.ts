import { describe, expect, it } from 'vitest'
import { gradientCss, gradientEndpoints, sortedStops } from './gradient'

describe('gradientCss', () => {
  const stops = [
    { color: '#0000FF', position: 100 },
    { color: '#FF0000', position: 0 },
  ]

  it('сортирует точки и собирает linear-gradient', () => {
    expect(gradientCss('linear', 135, stops)).toBe(
      'linear-gradient(135deg, #FF0000 0%, #0000FF 100%)',
    )
  })

  it('поддерживает радиальный градиент и дробные позиции', () => {
    expect(
      gradientCss('radial', 0, [
        { color: '#FFFFFF', position: 12.345 },
        { color: '#000000', position: 80 },
      ]),
    ).toBe('radial-gradient(circle at 50% 50%, #FFFFFF 12.35%, #000000 80%)')
  })

  it('sortedStops не меняет исходный массив', () => {
    const source = [...stops]
    sortedStops(source)
    expect(source).toEqual(stops)
  })
})

describe('gradientEndpoints', () => {
  it('0° ведёт снизу вверх', () => {
    const line = gradientEndpoints(0, 100, 50)
    expect(line.x0).toBeCloseTo(50, 6)
    expect(line.y0).toBeCloseTo(50, 6)
    expect(line.x1).toBeCloseTo(50, 6)
    expect(line.y1).toBeCloseTo(0, 6)
  })

  it('90° ведёт слева направо', () => {
    const line = gradientEndpoints(90, 100, 50)
    expect(line.x0).toBeCloseTo(0, 6)
    expect(line.y0).toBeCloseTo(25, 6)
    expect(line.x1).toBeCloseTo(100, 6)
    expect(line.y1).toBeCloseTo(25, 6)
  })

  it('180° ведёт сверху вниз', () => {
    const line = gradientEndpoints(180, 100, 50)
    expect(line.x0).toBeCloseTo(50, 6)
    expect(line.y0).toBeCloseTo(0, 6)
    expect(line.x1).toBeCloseTo(50, 6)
    expect(line.y1).toBeCloseTo(50, 6)
  })
})
