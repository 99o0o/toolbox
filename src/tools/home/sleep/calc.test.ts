import { describe, expect, it } from 'vitest'
import { addMinutes, bedtimes, formatTime, parseTime, wakeTimes } from './calc'

describe('sleep', () => {
  it('разбирает и форматирует время', () => {
    expect(parseTime('07:00')).toBe(420)
    expect(parseTime('23:15')).toBe(1395)
    expect(Number.isNaN(parseTime(''))).toBe(true)
    expect(Number.isNaN(parseTime('25:00'))).toBe(true)
    expect(formatTime(420)).toBe('07:00')
    expect(formatTime(1395)).toBe('23:15')
  })

  it('переносит время через полночь', () => {
    expect(addMinutes(420, -465)).toBe(1395)
    expect(addMinutes(1380, 465)).toBe(405)
  })

  it('считает отбой по времени подъёма', () => {
    expect(formatTime(bedtimes(parseTime('07:00'), [5])[0])).toBe('23:15')
    expect(bedtimes(parseTime('07:00'), [6, 5, 4, 3]).map(formatTime)).toEqual([
      '21:45',
      '23:15',
      '00:45',
      '02:15',
    ])
  })

  it('считает подъём по времени отбоя', () => {
    expect(formatTime(wakeTimes(parseTime('23:00'), [5])[0])).toBe('06:45')
    expect(wakeTimes(parseTime('23:00'), [3, 4, 5, 6]).map(formatTime)).toEqual([
      '03:45',
      '05:15',
      '06:45',
      '08:15',
    ])
  })
})
