import { describe, expect, it } from 'vitest'
import {
  bestOption,
  effectiveCashback,
  effectiveDiscount,
  effectivePrices,
  installmentNpv,
} from './calc'

describe('discount-cashback', () => {
  it('считает эффективную цену со скидкой и кэшбэком', () => {
    expect(effectiveDiscount(10000, 20)).toBe(8000)
    expect(effectiveDiscount(10000, 0)).toBe(10000)
    expect(effectiveDiscount(10000, 100)).toBe(0)
    expect(effectiveCashback(10000, 5)).toBe(9500)
    expect(Number.isNaN(effectiveDiscount(Number.NaN, 10))).toBe(true)
  })

  it('при ставке 0 рассрочка равна цене', () => {
    expect(installmentNpv(12000, 12, 0)).toBe(12000)
  })

  it('дисконтирует платежи по ставке вклада', () => {
    expect(installmentNpv(12000, 12, 12)).toBeCloseTo(11255.08, 1)
    expect(installmentNpv(12000, 6, 12)).toBeLessThan(12000)
  })

  it('без рассрочки или с пустым вводом — «—»', () => {
    expect(Number.isNaN(installmentNpv(12000, 0, 12))).toBe(true)
    expect(Number.isNaN(installmentNpv(12000, -3, 12))).toBe(true)
    expect(Number.isNaN(installmentNpv(Number.NaN, 12, 12))).toBe(true)
  })

  it('выбирает самый выгодный вариант', () => {
    expect(bestOption(effectivePrices(10000, 20, 5, 12, 12))).toBe('discount')
    expect(bestOption({ discount: 9500, cashback: 9000, installment: Number.NaN })).toBe('cashback')
    expect(
      bestOption({ discount: Number.NaN, cashback: Number.NaN, installment: Number.NaN }),
    ).toBeNull()
  })
})
