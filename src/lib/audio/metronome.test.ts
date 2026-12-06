import { describe, expect, it } from 'vitest'
import { beatIntervalSec, clampBpm, collectBeats } from './metronome'

describe('clampBpm', () => {
  it('держит темп в диапазоне 30–240', () => {
    expect(clampBpm(10)).toBe(30)
    expect(clampBpm(300)).toBe(240)
    expect(clampBpm(120.4)).toBe(120)
    expect(clampBpm(Number.NaN)).toBe(120)
  })
})

describe('beatIntervalSec', () => {
  it('считает интервал по темпу', () => {
    expect(beatIntervalSec(120)).toBeCloseTo(0.5)
    expect(beatIntervalSec(60)).toBeCloseTo(1)
    expect(beatIntervalSec(240)).toBeCloseTo(0.25)
    expect(beatIntervalSec(10)).toBeCloseTo(2)
  })
})

describe('collectBeats', () => {
  it('планирует удары без дрейфа', () => {
    const beats = collectBeats(10, 120, 12)
    expect(beats.map((beat) => beat.time)).toEqual([10, 10.5, 11, 11.5, 12])
    expect(beats.map((beat) => beat.index)).toEqual([0, 1, 2, 3, 4])
  })

  it('ставит акцент на первой доле такта', () => {
    const beats = collectBeats(0, 120, 2)
    expect(beats.filter((beat) => beat.accent).map((beat) => beat.index)).toEqual([0, 4])
  })

  it('продолжает нумерацию с переданного индекса', () => {
    const beats = collectBeats(10, 120, 11.1, 3)
    expect(beats.map((beat) => beat.index)).toEqual([3, 4, 5])
    expect(beats.map((beat) => beat.time)).toEqual([10, 10.5, 11])
    expect(beats[1].accent).toBe(true)
  })

  it('возвращает пусто, если время ещё не наступило', () => {
    expect(collectBeats(5, 120, 4.9)).toEqual([])
  })
})
