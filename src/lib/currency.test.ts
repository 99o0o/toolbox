import { describe, expect, it } from 'vitest'
import { convert, crossRate, invert } from './currency'

const RATES = { RUB: 1, USD: 90, EUR: 100 }

describe('currency', () => {
  it('переводит сумму по курсу RUB за единицу', () => {
    expect(convert(100, 'USD', 'RUB', RATES)).toBe(9000)
    expect(convert(100, 'USD', 'EUR', RATES)).toBe(90)
  })

  it('считает кросс-курс', () => {
    expect(crossRate('EUR', 'USD', RATES)).toBeCloseTo(100 / 90, 10)
    expect(crossRate('RUB', 'USD', RATES)).toBe(1 / 90)
  })

  it('переворачивает курс', () => {
    expect(invert(4)).toBe(0.25)
    expect(Number.isNaN(invert(0))).toBe(true)
  })

  it('неизвестный код даёт NaN', () => {
    expect(Number.isNaN(convert(100, 'XYZ', 'RUB', RATES))).toBe(true)
    expect(Number.isNaN(convert(100, 'USD', 'XYZ', RATES))).toBe(true)
    expect(Number.isNaN(crossRate('XYZ', 'USD', RATES))).toBe(true)
  })
})
