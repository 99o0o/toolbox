import { describe, expect, it } from 'vitest'
import { generateNoise, noiseStats } from './noise'

function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

describe('generateNoise', () => {
  it('делает буфер нужной длины', () => {
    expect(generateNoise('white', 100, seeded(1))).toHaveLength(100)
    expect(generateNoise('pink', 0, seeded(1))).toHaveLength(0)
    expect(generateNoise('brown', 12.9, seeded(1))).toHaveLength(12)
  })

  it('держит сэмплы в диапазоне −1…1', () => {
    for (const type of ['white', 'pink', 'brown'] as const) {
      const stats = noiseStats(generateNoise(type, 5000, seeded(7)))
      expect(stats.peak).toBeLessThanOrEqual(1)
      expect(stats.peak).toBeGreaterThan(0)
    }
  })

  it('белый шум симметричен около нуля', () => {
    const stats = noiseStats(generateNoise('white', 20000, seeded(3)))
    expect(Math.abs(stats.mean)).toBeLessThan(0.02)
    expect(stats.rms).toBeGreaterThan(0.5)
    expect(stats.rms).toBeLessThan(0.62)
  })

  it('одинаковый seed даёт одинаковый шум', () => {
    const first = generateNoise('pink', 200, seeded(42))
    const second = generateNoise('pink', 200, seeded(42))
    expect(Array.from(first)).toEqual(Array.from(second))
  })
})

describe('noiseStats', () => {
  it('считает RMS, пик и среднее', () => {
    const stats = noiseStats(new Float32Array([0, 1, -1]))
    expect(stats.rms).toBeCloseTo(Math.sqrt(2 / 3))
    expect(stats.peak).toBe(1)
    expect(stats.mean).toBeCloseTo(0)
  })

  it('возвращает нули для пустого буфера', () => {
    expect(noiseStats(new Float32Array(0))).toEqual({ rms: 0, peak: 0, mean: 0 })
  })
})
