import { describe, expect, it } from 'vitest'
import { NEUTRAL_ADJUST, adjustImageData, adjustPixel, clampChannel, isNeutral } from './adjust'

describe('adjustPixel', () => {
  it('нулевые значения не меняют пиксель', () => {
    expect(adjustPixel(10, 20, 30, 128, NEUTRAL_ADJUST)).toEqual([10, 20, 30, 128])
    expect(adjustPixel(255, 0, 128, 0, NEUTRAL_ADJUST)).toEqual([255, 0, 128, 0])
  })

  it('яркость сдвигает все каналы и ограничивает 0…255', () => {
    expect(adjustPixel(10, 20, 30, 255, { ...NEUTRAL_ADJUST, brightness: 50 })).toEqual([
      138, 148, 158, 255,
    ])
    expect(adjustPixel(100, 100, 100, 255, { ...NEUTRAL_ADJUST, brightness: 100 })).toEqual([
      255, 255, 255, 255,
    ])
    expect(adjustPixel(100, 100, 100, 255, { ...NEUTRAL_ADJUST, brightness: -100 })).toEqual([
      0, 0, 0, 255,
    ])
  })

  it('контраст растягивает вокруг середины', () => {
    expect(adjustPixel(100, 100, 100, 255, { ...NEUTRAL_ADJUST, contrast: 100 })).toEqual([
      72, 72, 72, 255,
    ])
    expect(adjustPixel(200, 200, 200, 255, { ...NEUTRAL_ADJUST, contrast: 100 })).toEqual([
      255, 255, 255, 255,
    ])
    expect(adjustPixel(30, 30, 30, 255, { ...NEUTRAL_ADJUST, contrast: -100 })).toEqual([
      128, 128, 128, 255,
    ])
  })

  it('насыщенность −100 даёт серый по яркости, +100 усиливает', () => {
    expect(adjustPixel(200, 100, 50, 255, { ...NEUTRAL_ADJUST, saturation: -100 })).toEqual([
      124, 124, 124, 255,
    ])
    expect(adjustPixel(200, 100, 50, 255, { ...NEUTRAL_ADJUST, saturation: 100 })).toEqual([
      255, 76, 0, 255,
    ])
  })

  it('температура греет красный и остужает синий', () => {
    expect(adjustPixel(100, 100, 100, 255, { ...NEUTRAL_ADJUST, temperature: 100 })).toEqual([
      130, 100, 70, 255,
    ])
    expect(adjustPixel(100, 100, 100, 255, { ...NEUTRAL_ADJUST, temperature: -100 })).toEqual([
      70, 100, 130, 255,
    ])
  })

  it('сохраняет прозрачность', () => {
    expect(adjustPixel(200, 100, 50, 0, { ...NEUTRAL_ADJUST, brightness: 20 })[3]).toBe(0)
  })
})

describe('clampChannel', () => {
  it('округляет и держит диапазон', () => {
    expect(clampChannel(-10)).toBe(0)
    expect(clampChannel(0.4)).toBe(0)
    expect(clampChannel(127.6)).toBe(128)
    expect(clampChannel(300)).toBe(255)
  })
})

describe('isNeutral', () => {
  it('узнаёт нулевые настройки', () => {
    expect(isNeutral(NEUTRAL_ADJUST)).toBe(true)
    expect(isNeutral({ ...NEUTRAL_ADJUST, contrast: 1 })).toBe(false)
  })
})

describe('adjustImageData', () => {
  it('нулевые настройки не трогают массив', () => {
    const data = new Uint8ClampedArray([1, 2, 3, 4, 250, 251, 252, 253])
    adjustImageData(data, NEUTRAL_ADJUST)
    expect(Array.from(data)).toEqual([1, 2, 3, 4, 250, 251, 252, 253])
  })

  it('меняет все пиксели и оставляет альфу', () => {
    const data = new Uint8ClampedArray([100, 100, 100, 40, 200, 200, 200, 0])
    adjustImageData(data, { ...NEUTRAL_ADJUST, brightness: 10 })
    expect(Array.from(data)).toEqual([126, 126, 126, 40, 226, 226, 226, 0])
  })
})
