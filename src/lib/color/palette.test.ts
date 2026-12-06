import { describe, expect, it } from 'vitest'
import { extractPalette, samplePixels } from './palette'

function fill(rgb: [number, number, number], count: number) {
  return Array.from({ length: count }, () => ({ r: rgb[0], g: rgb[1], b: rgb[2] }))
}

describe('extractPalette', () => {
  it('находит два явных кластера и их доли', () => {
    const palette = extractPalette([...fill([255, 0, 0], 300), ...fill([0, 0, 255], 100)], 2)
    expect(palette).toHaveLength(2)
    expect(palette[0].hex).toBe('#FF0000')
    expect(palette[0].share).toBeCloseTo(0.75, 5)
    expect(palette[1].hex).toBe('#0000FF')
    expect(palette[1].share).toBeCloseTo(0.25, 5)
  })

  it('не выдаёт больше цветов, чем есть', () => {
    const palette = extractPalette(fill([10, 20, 30], 50), 6)
    expect(palette).toHaveLength(1)
    expect(palette[0].hex).toBe('#0A141E')
    expect(palette[0].share).toBe(1)
  })

  it('усредняет пиксели внутри кластера', () => {
    const palette = extractPalette(
      [
        { r: 0, g: 0, b: 0 },
        { r: 10, g: 10, b: 10 },
      ],
      1,
    )
    expect(palette[0].hex).toBe('#050505')
  })

  it('склеивает почти одинаковые цвета', () => {
    const palette = extractPalette(
      [...fill([255, 0, 0], 100), ...fill([250, 5, 5], 100), ...fill([0, 0, 255], 100)],
      3,
    )
    expect(palette).toHaveLength(2)
    expect(palette[0].share).toBeCloseTo(2 / 3, 5)
    expect(palette[0].rgb.r).toBeGreaterThan(240)
  })

  it('пустой ввод и нулевой запрос', () => {
    expect(extractPalette([], 5)).toEqual([])
    expect(extractPalette(fill([1, 2, 3], 10), 0)).toEqual([])
  })
})

describe('samplePixels', () => {
  it('читает RGBA и пропускает прозрачное', () => {
    const data = new Uint8ClampedArray([
      255, 0, 0, 255, 0, 255, 0, 0, 0, 0, 255, 255,
    ])
    expect(samplePixels(data)).toEqual([
      { r: 255, g: 0, b: 0 },
      { r: 0, g: 0, b: 255 },
    ])
  })

  it('ограничивает выборку шагом', () => {
    const data = new Uint8ClampedArray(4000 * 4).fill(255)
    expect(samplePixels(data, 1000).length).toBeLessThanOrEqual(1001)
    expect(samplePixels(new Uint8ClampedArray(0))).toEqual([])
  })
})
