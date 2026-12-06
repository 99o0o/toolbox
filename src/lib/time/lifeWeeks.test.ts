import { describe, expect, it } from 'vitest'
import { lifeWeeks } from './lifeWeeks'

describe('lifeWeeks', () => {
  it('считает прожитые и оставшиеся недели', () => {
    const result = lifeWeeks('2000-01-01', 80, new Date(2026, 0, 1))
    expect(result.totalWeeks).toBe(4160)
    expect(result.livedWeeks).toBe(1356)
    expect(result.remainingWeeks).toBe(2804)
    expect(result.percent).toBeCloseTo(32.6, 1)
  })

  it('не уходит в минус для будущей даты рождения', () => {
    const result = lifeWeeks('2030-01-01', 80, new Date(2026, 0, 1))
    expect(result.livedWeeks).toBe(0)
    expect(result.remainingWeeks).toBe(4160)
  })

  it('не считает пустую дату', () => {
    expect(lifeWeeks('', 80).livedWeeks).toBeNaN()
    expect(lifeWeeks('2000-01-01', 0).totalWeeks).toBeNaN()
  })
})
