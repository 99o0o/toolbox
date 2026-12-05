import { describe, expect, it } from 'vitest'
import { incomeShare, savingMonths, workDays, workHours } from './calc'

describe('life-cost', () => {
  it('переводит цену в часы и дни работы', () => {
    expect(workHours(10000, 100000)).toBe(16)
    expect(workDays(10000, 100000)).toBe(2)
    expect(workHours(0, 100000)).toBe(0)
  })

  it('считает месяцы накоплений из свободных денег', () => {
    expect(savingMonths(30000, 100000, 40000)).toBe(0.5)
    expect(Number.isNaN(savingMonths(30000, 100000, 100000))).toBe(true)
    expect(Number.isNaN(savingMonths(30000, 100000, 120000))).toBe(true)
  })

  it('считает долю дохода и терпит нулевой доход', () => {
    expect(incomeShare(30000, 100000)).toBe(0.3)
    expect(Number.isNaN(incomeShare(50000, 0))).toBe(true)
    expect(Number.isNaN(incomeShare(50000, -1000))).toBe(true)
  })

  it('пустой ввод даёт NaN', () => {
    expect(Number.isNaN(workHours(Number.NaN, 100000))).toBe(true)
    expect(Number.isNaN(workDays(Number.NaN, 100000))).toBe(true)
    expect(Number.isNaN(savingMonths(Number.NaN, 100000, 0))).toBe(true)
  })
})
