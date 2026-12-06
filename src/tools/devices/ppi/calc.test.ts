import { describe, expect, it } from 'vitest'
import { pixelSizeMm, ppi, ppiGrade } from './calc'

describe('ppi', () => {
  it('считает плотность пикселей для 24" 1920×1080', () => {
    expect(ppi(1920, 1080, 24)).toBeCloseTo(91.79, 2)
  })

  it('считает размер пикселя в миллиметрах', () => {
    expect(pixelSizeMm(1920, 1080, 24)).toBeCloseTo(0.2767, 3)
  })

  it('оценивает плотность по порогам', () => {
    expect(ppiGrade(91.8)).toBe('низкая')
    expect(ppiGrade(110)).toBe('обычная')
    expect(ppiGrade(160)).toBe('обычная')
    expect(ppiGrade(160.1)).toBe('высокая')
    expect(ppiGrade(Number.NaN)).toBe('—')
  })

  it('пусто или 0 — «—»', () => {
    expect(Number.isNaN(ppi(1920, 1080, 0))).toBe(true)
    expect(Number.isNaN(ppi(0, 0, 24))).toBe(true)
    expect(Number.isNaN(pixelSizeMm(0, 0, 24))).toBe(true)
  })
})
