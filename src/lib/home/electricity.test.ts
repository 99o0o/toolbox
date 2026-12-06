import { describe, expect, it } from 'vitest'
import { electricityCost } from './electricity'

describe('electricityCost', () => {
  it('считает расход и стоимость', () => {
    const result = electricityCost(1000, 2, 30, 5)
    expect(result.kwhPerDay).toBe(2)
    expect(result.kwhPerMonth).toBe(60)
    expect(result.costPerDay).toBe(10)
    expect(result.costPerMonth).toBe(300)
    expect(result.costPerYear).toBe(3650)
  })

  it('считает слабый прибор, работающий круглосуточно', () => {
    const result = electricityCost(100, 24, 30, 4)
    expect(result.kwhPerMonth).toBeCloseTo(72, 9)
    expect(result.costPerMonth).toBeCloseTo(288, 9)
  })

  it('не считает отрицательные значения', () => {
    expect(electricityCost(-1, 2, 30, 5).kwhPerDay).toBeNaN()
    expect(electricityCost(100, Number.NaN, 30, 5).costPerMonth).toBeNaN()
  })
})
