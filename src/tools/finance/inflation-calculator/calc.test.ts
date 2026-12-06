import { describe, expect, it } from 'vitest'
import { convertAmount, cumulativeFactor, cumulativePercent } from './calc'

describe('inflation-calculator', () => {
  it('считает фактор США 2010 → 2025', () => {
    expect(cumulativeFactor('us', 2010, 2025)).toBeCloseTo(1.4776, 4)
    expect(convertAmount(100000, 'us', 2010, 2025)).toBeCloseTo(147759, 0)
    expect(cumulativePercent('us', 2010, 2025)).toBeCloseTo(47.76, 1)
  })

  it('считает фактор России 2010 → 2025', () => {
    expect(cumulativeFactor('ru', 2010, 2025)).toBeCloseTo(2.7777, 4)
    expect(convertAmount(100000, 'ru', 2010, 2025)).toBeCloseTo(277768, 0)
  })

  it('пересчитывает назад', () => {
    expect(cumulativeFactor('us', 2025, 2010)).toBeCloseTo(0.6768, 4)
  })

  it('одинаковые годы дают единицу и ноль процентов', () => {
    expect(cumulativeFactor('ru', 2015, 2015)).toBe(1)
    expect(cumulativePercent('ru', 2015, 2015)).toBe(0)
    expect(convertAmount(1234, 'us', 2020, 2020)).toBe(1234)
  })

  it('годы вне диапазона и пустая сумма дают NaN', () => {
    expect(Number.isNaN(cumulativeFactor('us', 1999, 2025))).toBe(true)
    expect(Number.isNaN(cumulativeFactor('us', 2010, 2026))).toBe(true)
    expect(Number.isNaN(convertAmount(Number.NaN, 'us', 2010, 2025))).toBe(true)
  })
})
