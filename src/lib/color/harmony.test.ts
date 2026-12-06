import { describe, expect, it } from 'vitest'
import { allHarmonies, harmonize, tintsAndShades } from './harmony'

describe('harmonize', () => {
  it('комплементарное: красный и циан', () => {
    expect(harmonize('#FF0000', 'complementary')).toEqual(['#FF0000', '#00FFFF'])
  })

  it('триада даёт красный, зелёный и синий', () => {
    expect(harmonize('#FF0000', 'triadic')).toEqual(['#FF0000', '#00FF00', '#0000FF'])
  })

  it('аналоговое сдвигает оттенок на ±30°', () => {
    expect(harmonize('#FF0000', 'analogous')).toEqual(['#FF0080', '#FF0000', '#FF8000'])
  })

  it('монохромное сохраняет оттенок и включает базовый цвет', () => {
    const colors = harmonize('#FF0000', 'mono')
    expect(colors).toHaveLength(5)
    expect(colors).toContain('#FF0000')
  })

  it('на мусоре возвращает пусто', () => {
    expect(harmonize('не цвет', 'triadic')).toEqual([])
    expect(allHarmonies('не цвет')).toHaveLength(5)
    expect(allHarmonies('не цвет')[0].colors).toEqual([])
  })
})

describe('tintsAndShades', () => {
  it('строит светлые и тёмные ступени от красного', () => {
    const result = tintsAndShades('#FF0000', 5)
    expect(result.tints[0]).toBe('#FFD5D5')
    expect(result.tints[4]).toBe('#FF2B2B')
    expect(result.shades[0]).toBe('#D50000')
    expect(result.shades[4]).toBe('#2B0000')
  })

  it('пустой ввод даёт пустые ряды', () => {
    expect(tintsAndShades('')).toEqual({ tints: [], shades: [] })
  })
})
