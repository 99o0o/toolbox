import { describe, expect, it } from 'vitest'
import { calculateDeposit } from './deposit'

const base = {
  amount: 100_000,
  annualRate: 12,
  months: 12,
  monthlyTopUp: 0,
  capitalization: 'monthly' as const,
}

describe('calculateDeposit', () => {
  it('считает ежемесячную капитализацию', () => {
    const result = calculateDeposit(base)
    expect(result).not.toBeNull()
    expect(result?.finalAmount).toBeCloseTo(112_682.5, 2)
    expect(result?.interest).toBeCloseTo(12_682.5, 2)
    expect(result?.contributions).toBe(100_000)
  })

  it('без капитализации проценты не растут сложным процентом', () => {
    const result = calculateDeposit({ ...base, capitalization: 'none' })
    expect(result?.finalAmount).toBeCloseTo(112_000, 2)
    expect(result?.interest).toBeCloseTo(12_000, 2)
  })

  it('капитализация раз в квартал', () => {
    const result = calculateDeposit({ ...base, capitalization: 'quarterly' })
    expect(result?.finalAmount).toBeCloseTo(112_550.88, 2)
  })

  it('учитывает ежемесячные пополнения', () => {
    const result = calculateDeposit({ ...base, monthlyTopUp: 10_000 })
    expect(result?.finalAmount).toBeCloseTo(239_507.53, 2)
    expect(result?.interest).toBeCloseTo(19_507.53, 2)
    expect(result?.contributions).toBe(220_000)
  })

  it('при нулевой ставке возвращает только взносы', () => {
    const result = calculateDeposit({ ...base, annualRate: 0, monthlyTopUp: 5_000 })
    expect(result?.finalAmount).toBe(160_000)
    expect(result?.interest).toBe(0)
  })

  it('строит график по месяцам', () => {
    const result = calculateDeposit(base)
    expect(result?.schedule).toHaveLength(12)
    expect(result?.schedule[11].balance).toBeCloseTo(result?.finalAmount ?? 0, 6)
  })

  it('пустой и отрицательный ввод — null', () => {
    expect(calculateDeposit({ ...base, amount: -1 })).toBeNull()
    expect(calculateDeposit({ ...base, months: 0 })).toBeNull()
    expect(calculateDeposit({ ...base, annualRate: Number.NaN })).toBeNull()
    expect(calculateDeposit({ ...base, monthlyTopUp: -10 })).toBeNull()
  })
})
