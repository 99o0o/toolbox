import { describe, expect, it } from 'vitest'
import { addDays, dayDifference, daysUntil, parseDateInput, weekdayRu } from './dates'

describe('parseDateInput', () => {
  it('принимает только существующую дату', () => {
    expect(parseDateInput('2026-12-06')?.toISOString()).toBe('2026-12-06T00:00:00.000Z')
    expect(parseDateInput('2026-02-30')).toBeNull()
    expect(parseDateInput('06.12.2026')).toBeNull()
    expect(parseDateInput('')).toBeNull()
  })
})

describe('dayDifference', () => {
  it('считает разницу в днях', () => {
    expect(dayDifference('2026-01-01', '2026-12-31')).toBe(364)
    expect(dayDifference('2026-12-31', '2026-01-01')).toBe(-364)
    expect(dayDifference('2026-01-01', '2026-01-01')).toBe(0)
  })

  it('учитывает високосный год', () => {
    expect(dayDifference('2024-02-28', '2024-03-01')).toBe(2)
  })
})

describe('addDays', () => {
  it('прибавляет и вычитает дни через границу месяца', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29')
  })

  it('не ломается на пустой дате', () => {
    expect(addDays('', 5)).toBe('')
  })
})

describe('weekdayRu и daysUntil', () => {
  it('называет день недели', () => {
    expect(weekdayRu('2026-01-01')).toBe('четверг')
    expect(weekdayRu('2026-12-06')).toBe('воскресенье')
  })

  it('считает дни до даты от фиксированного дня', () => {
    const today = new Date(2026, 0, 1)
    expect(daysUntil('2026-01-31', today)).toBe(30)
    expect(daysUntil('2025-12-31', today)).toBe(-1)
  })
})
