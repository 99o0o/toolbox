import { describe, expect, it } from 'vitest'
import { bmi, bmiCategory, healthyRange } from './calc'

describe('bmi', () => {
  it('считает индекс массы тела', () => {
    expect(bmi(70, 175)).toBeCloseTo(22.86, 2)
  })

  it('определяет категорию по ВОЗ на границах', () => {
    expect(bmiCategory(18.4)).toBe('недостаточный вес')
    expect(bmiCategory(18.5)).toBe('норма')
    expect(bmiCategory(24.9)).toBe('норма')
    expect(bmiCategory(25)).toBe('избыточный вес')
    expect(bmiCategory(29.9)).toBe('избыточный вес')
    expect(bmiCategory(30)).toBe('ожирение')
  })

  it('считает здоровый диапазон веса', () => {
    const range = healthyRange(175)
    expect(range.min).toBeCloseTo(56.66, 2)
    expect(range.max).toBeCloseTo(76.26, 2)
  })

  it('пусто или 0 — NaN и «—»', () => {
    expect(Number.isNaN(bmi(70, 0))).toBe(true)
    expect(Number.isNaN(bmi(0, 175))).toBe(true)
    expect(bmiCategory(Number.NaN)).toBe('—')
    expect(Number.isNaN(healthyRange(0).min)).toBe(true)
  })
})
