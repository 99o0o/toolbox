import { describe, expect, it } from 'vitest'
import { baseUnitLabel, compareUnitPrices, pricePerBase, toBaseQuantity } from './unitPrice'

describe('unitPrice', () => {
  it('нормализует граммы в килограммы и миллилитры в литры', () => {
    expect(toBaseQuantity(500, 'г')).toBe(0.5)
    expect(toBaseQuantity(1.5, 'кг')).toBe(1.5)
    expect(toBaseQuantity(250, 'мл')).toBe(0.25)
    expect(toBaseQuantity(2, 'шт')).toBe(2)
  })

  it('считает цену за базовую единицу', () => {
    expect(pricePerBase(100, 500, 'г').perBase).toBe(200)
    expect(pricePerBase(90, 1.5, 'кг').perBase).toBe(60)
    expect(pricePerBase(80, 400, 'мл').perBase).toBe(200)
    expect(pricePerBase(50, 2, 'шт').perBase).toBe(25)
  })

  it('количество 0 или пусто даёт «—»', () => {
    expect(Number.isNaN(pricePerBase(100, 0, 'кг').perBase)).toBe(true)
    expect(Number.isNaN(pricePerBase(100, -1, 'кг').perBase)).toBe(true)
    expect(Number.isNaN(pricePerBase(Number.NaN, 1, 'кг').perBase)).toBe(true)
  })

  it('сравнивает цены и считает разницу в процентах', () => {
    const a = pricePerBase(100, 1, 'кг')
    const b = pricePerBase(150, 1, 'кг')
    const result = compareUnitPrices(a, b)
    expect(result.cheaper).toBe('a')
    expect(result.diffPercent).toBeCloseTo(50, 5)
    expect(compareUnitPrices(a, a).cheaper).toBe('tie')
  })

  it('разные размерности — без вердикта', () => {
    const a = pricePerBase(100, 1, 'кг')
    const b = pricePerBase(50, 1, 'шт')
    const result = compareUnitPrices(a, b)
    expect(result.cheaper).toBeNull()
    expect(Number.isNaN(result.diffPercent)).toBe(true)
  })

  it('подписывает базовые единицы', () => {
    expect(baseUnitLabel('mass')).toBe('кг')
    expect(baseUnitLabel('volume')).toBe('л')
    expect(baseUnitLabel('count')).toBe('шт')
  })
})
