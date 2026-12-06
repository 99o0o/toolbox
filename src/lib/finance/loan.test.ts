import { describe, expect, it } from 'vitest'
import { calculateLoan, calculateMortgage } from './loan'

const annuity = {
  amount: 1_000_000,
  annualRate: 12,
  months: 12,
  type: 'annuity' as const,
}

describe('calculateLoan', () => {
  it('считает аннуитет', () => {
    const result = calculateLoan(annuity)
    expect(result).not.toBeNull()
    expect(result?.monthlyPayment).toBeCloseTo(88_848.79, 2)
    expect(result?.totalPayment).toBeCloseTo(1_066_185.46, 2)
    expect(result?.totalInterest).toBeCloseTo(66_185.46, 2)
  })

  it('аннуитет закрывает долг в ноль', () => {
    const result = calculateLoan(annuity)
    expect(result?.schedule).toHaveLength(12)
    expect(result?.schedule[11].balance).toBeCloseTo(0, 6)
    const principal = result?.schedule.reduce((sum, row) => sum + row.principal, 0) ?? 0
    expect(principal).toBeCloseTo(1_000_000, 6)
  })

  it('дифференцированный: первый и последний платёж', () => {
    const result = calculateLoan({ ...annuity, type: 'differentiated' })
    expect(result?.firstPayment).toBeCloseTo(93_333.33, 2)
    expect(result?.lastPayment).toBeCloseTo(84_166.67, 2)
    expect(result?.totalInterest).toBeCloseTo(65_000, 2)
    expect(result?.totalPayment).toBeCloseTo(1_065_000, 2)
  })

  it('нулевая ставка делит долг поровну', () => {
    const result = calculateLoan({ ...annuity, annualRate: 0 })
    expect(result?.monthlyPayment).toBeCloseTo(83_333.33, 2)
    expect(result?.totalPayment).toBeCloseTo(1_000_000, 6)
    expect(result?.totalInterest).toBe(0)
  })

  it('пустой и отрицательный ввод — null', () => {
    expect(calculateLoan({ ...annuity, amount: 0 })).toBeNull()
    expect(calculateLoan({ ...annuity, months: 0 })).toBeNull()
    expect(calculateLoan({ ...annuity, annualRate: -1 })).toBeNull()
  })
})

describe('calculateMortgage', () => {
  it('вычитает первый взнос из цены', () => {
    const result = calculateMortgage({
      price: 5_000_000,
      downPayment: 1_000_000,
      annualRate: 12,
      months: 120,
      type: 'annuity',
    })
    expect(result).not.toBeNull()
    expect(result?.loanAmount).toBe(4_000_000)
    expect(result?.schedule).toHaveLength(120)
    expect(result?.totalPayment).toBeGreaterThan(4_000_000)
  })

  it('взнос больше цены или равен ей — null', () => {
    expect(
      calculateMortgage({
        price: 1_000_000,
        downPayment: 1_000_000,
        annualRate: 12,
        months: 120,
        type: 'annuity',
      }),
    ).toBeNull()
    expect(
      calculateMortgage({
        price: 1_000_000,
        downPayment: -1,
        annualRate: 12,
        months: 120,
        type: 'annuity',
      }),
    ).toBeNull()
  })
})
