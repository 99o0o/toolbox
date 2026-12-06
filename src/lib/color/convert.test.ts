import { describe, expect, it } from 'vitest'
import {
  formatCmyk,
  formatCss,
  formatHex,
  formatHsl,
  formatHsv,
  formatLab,
  formatOklch,
  formatRgb,
  formatRgba,
  hslToRgb,
  parseColor,
  readableText,
  rgbToCmyk,
  rgbToHsl,
  rgbToHsv,
  rgbToLab,
  rgbToOklch,
} from './convert'

const RED = { r: 255, g: 0, b: 0 }
const GREEN = { r: 0, g: 255, b: 0 }
const BLUE = { r: 0, g: 0, b: 255 }
const GRAY = { r: 128, g: 128, b: 128 }

describe('parseColor', () => {
  it('читает hex в коротком и длинном виде', () => {
    expect(parseColor('#f00')).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(parseColor('#FF5733')).toEqual({ r: 255, g: 87, b: 51, a: 1 })
    expect(parseColor('#00000000')).toEqual({ r: 0, g: 0, b: 0, a: 0 })
  })

  it('читает rgb, rgba, hsl и имена', () => {
    expect(parseColor('rgb(255, 0, 0)')).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(parseColor('rgb(255 87 51 / 50%)')).toMatchObject({ r: 255, g: 87, b: 51 })
    expect(parseColor('rgba(255, 87, 51, 0.5)')?.a).toBeCloseTo(0.5, 5)
    expect(parseColor('hsl(0, 100%, 50%)')).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(parseColor('red')).toEqual({ r: 255, g: 0, b: 0, a: 1 })
  })

  it('возвращает null на мусоре', () => {
    expect(parseColor('')).toBeNull()
    expect(parseColor('#12')).toBeNull()
    expect(parseColor('rgb(1, 2)')).toBeNull()
    expect(parseColor('не цвет')).toBeNull()
  })
})

describe('конвертации RGB', () => {
  it('HSL: красный, серый и белый', () => {
    expect(rgbToHsl(RED)).toEqual({ h: 0, s: 100, l: 50 })
    expect(rgbToHsl(GRAY).l).toBeCloseTo(50.196, 3)
    expect(rgbToHsl({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, l: 100 })
  })

  it('HSL обратно в RGB', () => {
    expect(hslToRgb(0, 100, 50)).toMatchObject({ r: 255, g: 0, b: 0 })
    expect(hslToRgb(120, 100, 50).g).toBeCloseTo(255, 5)
    expect(hslToRgb(240, 100, 50).b).toBeCloseTo(255, 5)
    expect(hslToRgb(0, 0, 0)).toEqual({ r: 0, g: 0, b: 0 })
  })

  it('HSV: красный и серый', () => {
    expect(rgbToHsv(RED)).toEqual({ h: 0, s: 100, v: 100 })
    expect(rgbToHsv(GRAY).s).toBe(0)
    expect(rgbToHsv(GRAY).v).toBeCloseTo(50.196, 3)
  })

  it('CMYK: красный, зелёный, синий, чёрный', () => {
    expect(rgbToCmyk(RED)).toEqual({ c: 0, m: 100, y: 100, k: 0 })
    expect(rgbToCmyk(GREEN)).toEqual({ c: 100, m: 0, y: 100, k: 0 })
    expect(rgbToCmyk(BLUE)).toEqual({ c: 100, m: 100, y: 0, k: 0 })
    expect(rgbToCmyk({ r: 0, g: 0, b: 0 })).toEqual({ c: 0, m: 0, y: 0, k: 100 })
  })

  it('Lab: эталонные значения sRGB D65', () => {
    const red = rgbToLab(RED)
    expect(red.l).toBeCloseTo(53.24, 1)
    expect(red.a).toBeCloseTo(80.09, 1)
    expect(red.b).toBeCloseTo(67.2, 1)

    const green = rgbToLab(GREEN)
    expect(green.l).toBeCloseTo(87.73, 1)
    expect(green.a).toBeCloseTo(-86.18, 1)
    expect(green.b).toBeCloseTo(83.18, 1)

    const white = rgbToLab({ r: 255, g: 255, b: 255 })
    expect(white.l).toBeCloseTo(100, 3)
    expect(white.a).toBeCloseTo(0, 3)
    expect(white.b).toBeCloseTo(0, 3)

    const gray = rgbToLab(GRAY)
    expect(gray.l).toBeCloseTo(53.585, 2)
    expect(gray.a).toBeCloseTo(0, 2)
    expect(gray.b).toBeCloseTo(0, 2)
  })

  it('OKLCH: эталонные значения', () => {
    const red = rgbToOklch(RED)
    expect(red.l).toBeCloseTo(0.62796, 4)
    expect(red.c).toBeCloseTo(0.25768, 4)
    expect(red.h).toBeCloseTo(29.234, 1)

    const green = rgbToOklch(GREEN)
    expect(green.l).toBeCloseTo(0.86644, 4)
    expect(green.h).toBeCloseTo(142.5, 0)

    const white = rgbToOklch({ r: 255, g: 255, b: 255 })
    expect(white.l).toBeCloseTo(1, 3)
    expect(white.c).toBeCloseTo(0, 3)
  })
})

describe('форматирование', () => {
  it('hex с альфой и без', () => {
    expect(formatHex(RED)).toBe('#FF0000')
    expect(formatHex({ r: 255, g: 87, b: 51 })).toBe('#FF5733')
    expect(formatHex(RED, 0.5)).toBe('#FF000080')
  })

  it('строки CSS и цветовых моделей', () => {
    expect(formatRgb(RED)).toBe('rgb(255, 0, 0)')
    expect(formatRgba({ r: 255, g: 0, b: 0, a: 0.5 })).toBe('rgba(255, 0, 0, 0.5)')
    expect(formatHsl(RED)).toBe('hsl(0, 100%, 50%)')
    expect(formatHsv(RED)).toBe('hsv(0, 100%, 100%)')
    expect(formatCmyk(RED)).toBe('cmyk(0%, 100%, 100%, 0%)')
    expect(formatLab(RED)).toBe('lab(53.2 80.1 67.2)')
    expect(formatOklch(RED)).toBe('oklch(62.8% 0.2577 29.23)')
    expect(formatCss({ ...RED, a: 1 })).toBe('color: #FF0000;')
  })

  it('подбирает читаемый текст на фоне', () => {
    expect(readableText({ r: 255, g: 255, b: 255 })).toBe('#000000')
    expect(readableText({ r: 0, g: 0, b: 0 })).toBe('#FFFFFF')
  })
})
