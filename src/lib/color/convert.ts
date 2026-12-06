export type RGB = { r: number; g: number; b: number }
export type RGBA = RGB & { a: number }
export type HSL = { h: number; s: number; l: number }
export type HSV = { h: number; s: number; v: number }
export type CMYK = { c: number; m: number; y: number; k: number }
export type Lab = { l: number; a: number; b: number }
export type Oklch = { l: number; c: number; h: number }

const NAMED: Record<string, string> = {
  black: '#000000',
  white: '#ffffff',
  red: '#ff0000',
  lime: '#00ff00',
  green: '#008000',
  blue: '#0000ff',
  yellow: '#ffff00',
  cyan: '#00ffff',
  aqua: '#00ffff',
  magenta: '#ff00ff',
  fuchsia: '#ff00ff',
  gray: '#808080',
  grey: '#808080',
  silver: '#c0c0c0',
  maroon: '#800000',
  olive: '#808000',
  navy: '#000080',
  purple: '#800080',
  teal: '#008080',
  orange: '#ffa500',
  pink: '#ffc0cb',
  brown: '#a52a2a',
  transparent: '#00000000',
}

const D65 = { x: 0.95047, y: 1, z: 1.08883 }
const LAB_EPS = 216 / 24389
const LAB_KAPPA = 24389 / 27

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function round(value: number, digits = 0): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360
}

function parseAlpha(part: string | undefined): number {
  if (part === undefined) return 1
  const value = part.endsWith('%') ? parseFloat(part) / 100 : parseFloat(part)
  return Number.isFinite(value) ? clamp(value, 0, 1) : 1
}

function parseHex(text: string): RGBA | null {
  const hex = text.slice(1)
  if (!/^[0-9a-f]+$/.test(hex)) return null
  if (hex.length === 3 || hex.length === 4) {
    const [r, g, b, a] = hex.split('').map((ch) => parseInt(ch + ch, 16))
    return { r, g, b, a: a === undefined ? 1 : a / 255 }
  }
  if (hex.length === 6 || hex.length === 8) {
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1,
    }
  }
  return null
}

function parseRgbPart(part: string, max: number): number {
  return part.endsWith('%') ? (parseFloat(part) / 100) * max : parseFloat(part)
}

export function parseColor(input: string): RGBA | null {
  const text = input.trim().toLowerCase()
  if (!text) return null
  if (NAMED[text]) return parseColor(NAMED[text])
  if (text.startsWith('#')) return parseHex(text)

  const match = text.match(/^([a-z]+)\((.*)\)$/)
  if (!match) return null
  const parts = match[2].split(/[\s,/]+/).filter(Boolean)

  if (match[1] === 'rgb' || match[1] === 'rgba') {
    if (parts.length < 3) return null
    const r = parseRgbPart(parts[0], 255)
    const g = parseRgbPart(parts[1], 255)
    const b = parseRgbPart(parts[2], 255)
    if (![r, g, b].every(Number.isFinite)) return null
    return { r: clamp(r, 0, 255), g: clamp(g, 0, 255), b: clamp(b, 0, 255), a: parseAlpha(parts[3]) }
  }

  if (match[1] === 'hsl' || match[1] === 'hsla') {
    if (parts.length < 3) return null
    const h = parseFloat(parts[0])
    const s = parseFloat(parts[1])
    const l = parseFloat(parts[2])
    if (![h, s, l].every(Number.isFinite)) return null
    const rgb = hslToRgb(h, clamp(s, 0, 100), clamp(l, 0, 100))
    return { ...rgb, a: parseAlpha(parts[3]) }
  }

  return null
}

export function formatHex(color: RGB, alpha = 1): string {
  const hex = [color.r, color.g, color.b]
    .map((value) => Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
  if (alpha < 1) {
    const a = Math.round(clamp(alpha, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase()
    return `#${hex}${a}`
  }
  return `#${hex}`
}

export function rgbToHsl(color: RGB): HSL {
  const r = color.r / 255
  const g = color.g / 255
  const b = color.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  const l = (max + min) / 2

  if (delta === 0) return { h: 0, s: 0, l: l * 100 }

  const s = delta / (1 - Math.abs(2 * l - 1))
  let h: number
  if (max === r) h = ((g - b) / delta) % 6
  else if (max === g) h = (b - r) / delta + 2
  else h = (r - g) / delta + 4
  h *= 60
  if (h < 0) h += 360
  return { h, s: s * 100, l: l * 100 }
}

export function hslToRgb(hue: number, saturation: number, lightness: number): RGB {
  const h = normalizeHue(hue)
  const s = clamp(saturation, 0, 100) / 100
  const l = clamp(lightness, 0, 100) / 100
  const c = (1 - Math.abs(2 * l - 1)) * s
  const hp = h / 60
  const x = c * (1 - Math.abs((hp % 2) - 1))
  const m = l - c / 2

  let rgb: [number, number, number]
  if (hp < 1) rgb = [c, x, 0]
  else if (hp < 2) rgb = [x, c, 0]
  else if (hp < 3) rgb = [0, c, x]
  else if (hp < 4) rgb = [0, x, c]
  else if (hp < 5) rgb = [x, 0, c]
  else rgb = [c, 0, x]

  return {
    r: (rgb[0] + m) * 255,
    g: (rgb[1] + m) * 255,
    b: (rgb[2] + m) * 255,
  }
}

export function rgbToHsv(color: RGB): HSV {
  const r = color.r / 255
  const g = color.g / 255
  const b = color.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  let h = 0
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6
    else if (max === g) h = (b - r) / delta + 2
    else h = (r - g) / delta + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max === 0 ? 0 : (delta / max) * 100, v: max * 100 }
}

export function rgbToCmyk(color: RGB): CMYK {
  const r = color.r / 255
  const g = color.g / 255
  const b = color.b / 255
  const k = 1 - Math.max(r, g, b)
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 }
  return {
    c: ((1 - r - k) / (1 - k)) * 100,
    m: ((1 - g - k) / (1 - k)) * 100,
    y: ((1 - b - k) / (1 - k)) * 100,
    k: k * 100,
  }
}

function srgbToLinear(value: number): number {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function linearToXyz(color: RGB) {
  const r = srgbToLinear(color.r)
  const g = srgbToLinear(color.g)
  const b = srgbToLinear(color.b)
  return {
    x: 0.4124564 * r + 0.3575761 * g + 0.1804375 * b,
    y: 0.2126729 * r + 0.7151522 * g + 0.072175 * b,
    z: 0.0193339 * r + 0.119192 * g + 0.9503041 * b,
  }
}

function labF(value: number): number {
  return value > LAB_EPS ? Math.cbrt(value) : (LAB_KAPPA * value + 16) / 116
}

export function rgbToLab(color: RGB): Lab {
  const xyz = linearToXyz(color)
  const fx = labF(xyz.x / D65.x)
  const fy = labF(xyz.y / D65.y)
  const fz = labF(xyz.z / D65.z)
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) }
}

export function rgbToOklch(color: RGB): Oklch {
  const r = srgbToLinear(color.r)
  const g = srgbToLinear(color.g)
  const b = srgbToLinear(color.b)

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s

  const c = Math.sqrt(A * A + B * B)
  const h = c < 1e-6 ? 0 : normalizeHue((Math.atan2(B, A) * 180) / Math.PI)
  return { l: L, c, h }
}

export function relativeLuminance(color: RGB): number {
  const r = srgbToLinear(color.r)
  const g = srgbToLinear(color.g)
  const b = srgbToLinear(color.b)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function readableText(color: RGB): string {
  return relativeLuminance(color) > 0.179 ? '#000000' : '#FFFFFF'
}

export function formatRgb(color: RGB): string {
  return `rgb(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)})`
}

export function formatRgba(color: RGBA): string {
  return `rgba(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}, ${round(color.a, 2)})`
}

export function formatHsl(color: RGB): string {
  const hsl = rgbToHsl(color)
  return `hsl(${round(hsl.h)}, ${round(hsl.s)}%, ${round(hsl.l)}%)`
}

export function formatHsv(color: RGB): string {
  const hsv = rgbToHsv(color)
  return `hsv(${round(hsv.h)}, ${round(hsv.s)}%, ${round(hsv.v)}%)`
}

export function formatCmyk(color: RGB): string {
  const cmyk = rgbToCmyk(color)
  return `cmyk(${round(cmyk.c)}%, ${round(cmyk.m)}%, ${round(cmyk.y)}%, ${round(cmyk.k)}%)`
}

export function formatLab(color: RGB): string {
  const lab = rgbToLab(color)
  return `lab(${round(lab.l, 1)} ${round(lab.a, 1)} ${round(lab.b, 1)})`
}

export function formatOklch(color: RGB): string {
  const oklch = rgbToOklch(color)
  return `oklch(${round(oklch.l * 100, 1)}% ${round(oklch.c, 4)} ${round(oklch.h, 2)})`
}

export function formatCss(color: RGBA): string {
  return `color: ${formatHex(color, color.a)};`
}
