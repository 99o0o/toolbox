import { describe, expect, it } from 'vitest'
import { formatInZone, offsetLabel, timeZoneList, zonedTimeToUtc, zoneOffsetMinutes } from './zone'

describe('zonedTimeToUtc', () => {
  it('переводит московское время в UTC', () => {
    const instant = zonedTimeToUtc(
      { year: 2026, month: 1, day: 15, hour: 12, minute: 0 },
      'Europe/Moscow',
    )
    expect(instant.toISOString()).toBe('2026-01-15T09:00:00.000Z')
  })

  it('учитывает летнее время Нью-Йорка', () => {
    const winter = zonedTimeToUtc(
      { year: 2026, month: 1, day: 15, hour: 12, minute: 0 },
      'America/New_York',
    )
    const summer = zonedTimeToUtc(
      { year: 2026, month: 7, day: 15, hour: 12, minute: 0 },
      'America/New_York',
    )
    expect(winter.toISOString()).toBe('2026-01-15T17:00:00.000Z')
    expect(summer.toISOString()).toBe('2026-07-15T16:00:00.000Z')
  })
})

describe('zoneOffsetMinutes', () => {
  it('считает смещения зон', () => {
    expect(zoneOffsetMinutes(new Date('2026-01-15T00:00:00Z'), 'Europe/Moscow')).toBe(180)
    expect(zoneOffsetMinutes(new Date('2026-01-15T00:00:00Z'), 'America/New_York')).toBe(-300)
    expect(zoneOffsetMinutes(new Date('2026-07-15T00:00:00Z'), 'America/New_York')).toBe(-240)
  })
})

describe('formatInZone', () => {
  it('показывает дату и время в целевой зоне', () => {
    const result = formatInZone(new Date('2026-07-01T09:00:00Z'), 'Europe/Moscow')
    expect(result.text).toBe('01.07.2026, 12:00')
    expect(result.weekday).toBe('среда')
    expect(result.offsetMinutes).toBe(180)
  })
})

describe('offsetLabel и список зон', () => {
  it('подписывает смещение', () => {
    expect(offsetLabel(180)).toBe('UTC+3:00')
    expect(offsetLabel(-300)).toBe('UTC−5:00')
    expect(offsetLabel(330)).toBe('UTC+5:30')
  })

  it('отдаёт непустой список зон', () => {
    const zones = timeZoneList()
    expect(zones.length).toBeGreaterThan(10)
    expect(zones).toContain('Europe/Moscow')
  })
})
