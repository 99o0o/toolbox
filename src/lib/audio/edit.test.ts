import { describe, expect, it } from 'vitest'
import {
  applyGain,
  changeSpeed,
  dbToGain,
  fadeChannels,
  normalize,
  peakLevel,
  removeSilence,
  trimChannels,
  type Channels,
} from './edit'

const mono = (values: number[]): Channels => [new Float32Array(values)]

describe('trimChannels', () => {
  it('вырезает участок по индексам', () => {
    const out = trimChannels(mono([0, 1, 2, 3, 4, 5]), 2, 5)
    expect(Array.from(out[0])).toEqual([2, 3, 4])
  })

  it('обрезает границы и не падает на пустом выделении', () => {
    const out = trimChannels(mono([0, 1, 2, 3]), -10, 100)
    expect(Array.from(out[0])).toEqual([0, 1, 2, 3])
    expect(trimChannels(mono([0, 1, 2, 3]), 3, 1)[0].length).toBe(0)
  })
})

describe('fadeChannels', () => {
  it('делает линейный вход и выход', () => {
    const out = fadeChannels(mono(new Array(1000).fill(1)), 1000, 0.1, 0.2)
    expect(out[0][0]).toBe(0)
    expect(out[0][50]).toBeCloseTo(0.5)
    expect(out[0][100]).toBe(1)
    expect(out[0][999]).toBe(0)
    expect(out[0][900]).toBeCloseTo(0.495)
  })

  it('не выходит за длину записи', () => {
    const out = fadeChannels(mono(new Array(10).fill(1)), 1000, 5, 5)
    expect(out[0].length).toBe(10)
    expect(Number.isFinite(out[0][5])).toBe(true)
  })
})

describe('gain', () => {
  it('переводит децибелы в усиление', () => {
    expect(dbToGain(0)).toBe(1)
    expect(dbToGain(6)).toBeCloseTo(1.9953, 3)
  })

  it('усиливает и ограничивает клиппинг', () => {
    const out = applyGain(mono([0.5, -0.5]), 6)
    expect(out[0][0]).toBeCloseTo(0.9977, 3)
    expect(out[0][1]).toBeCloseTo(-0.9977, 3)
    expect(applyGain(mono([2, -2]), 0)[0][0]).toBe(1)
    expect(applyGain(mono([2, -2]), 0)[0][1]).toBe(-1)
  })
})

describe('normalize', () => {
  it('поднимает тихий сигнал до −1 dBFS', () => {
    const result = normalize(mono([0.25, -0.125]), -1)
    expect(peakLevel(result.channels)).toBeCloseTo(dbToGain(-1), 4)
    expect(result.gainDb).toBeCloseTo(11.04, 1)
  })

  it('не трогает нулевую тишину', () => {
    const result = normalize(mono([0, 0, 0]), -1)
    expect(result.gainDb).toBe(0)
    expect(Array.from(result.channels[0])).toEqual([0, 0, 0])
  })
})

describe('removeSilence', () => {
  it('убирает длинные паузы, короткие оставляет', () => {
    const values = [
      ...new Array(300).fill(0),
      ...new Array(300).fill(0.5),
      ...new Array(200).fill(0),
      ...new Array(300).fill(0.5),
    ]
    const result = removeSilence(mono(values), 1000, -60, 250)
    expect(result.removedSec).toBeCloseTo(0.3)
    expect(result.channels[0].length).toBe(800)
    expect(result.channels[0][0]).toBeCloseTo(0.5)
    expect(result.channels[0][300]).toBe(0)
    expect(result.channels[0][500]).toBeCloseTo(0.5)
  })

  it('не меняет запись без пауз', () => {
    const result = removeSilence(mono(new Array(100).fill(0.5)), 1000, -60, 100)
    expect(result.removedSec).toBe(0)
    expect(result.channels[0].length).toBe(100)
  })
})

describe('changeSpeed', () => {
  it('ускоряет вдвое и сокращает длину', () => {
    const out = changeSpeed(mono([0, 1, 2, 3]), 2)
    expect(out[0].length).toBe(2)
    expect(Array.from(out[0])).toEqual([0, 2])
  })

  it('замедляет и интерполирует', () => {
    const out = changeSpeed(mono([0, 1, 2, 3]), 0.5)
    expect(out[0].length).toBe(8)
    expect(out[0][0]).toBe(0)
    expect(out[0][1]).toBeCloseTo(0.5)
    expect(out[0][7]).toBeCloseTo(3)
  })
})
