import { describe, expect, it } from 'vitest'
import { addPercent, percentOf, shareOf, subtractPercent } from './percent'

describe('percent', () => {
  it('считает процент от числа', () => {
    expect(percentOf(200, 15)).toBe(30)
    expect(percentOf(0, 50)).toBe(0)
    expect(percentOf(-100, 10)).toBe(-10)
  })

  it('возвращает долю и терпит деление на ноль', () => {
    expect(shareOf(25, 200)).toBe(0.125)
    expect(Number.isNaN(shareOf(1, 0))).toBe(true)
    expect(Number.isNaN(shareOf(1, Number.NaN))).toBe(true)
  })

  it('прибавляет и вычитает процент', () => {
    expect(addPercent(1000, 20)).toBe(1200)
    expect(subtractPercent(1000, 20)).toBe(800)
    expect(addPercent(100, -10)).toBe(90)
    expect(subtractPercent(100, -10)).toBeCloseTo(110, 10)
  })

  it('пробрасывает пустой ввод как NaN', () => {
    expect(Number.isNaN(percentOf(Number.NaN, 10))).toBe(true)
    expect(Number.isNaN(addPercent(Number.NaN, 10))).toBe(true)
    expect(Number.isNaN(subtractPercent(100, Number.NaN))).toBe(true)
  })
})
