import { clamp, formatHex, hslToRgb, parseColor, rgbToHsl, type RGB } from './convert'

export type HarmonyId =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split'
  | 'tetradic'
  | 'mono'

export type Harmony = { id: HarmonyId; title: string; colors: string[] }
export type Shades = { tints: string[]; shades: string[] }

const HARMONIES: Array<{ id: HarmonyId; title: string; shifts: number[] }> = [
  { id: 'complementary', title: 'Комплементарное', shifts: [0, 180] },
  { id: 'analogous', title: 'Аналоговое', shifts: [-30, 0, 30] },
  { id: 'triadic', title: 'Триада', shifts: [0, 120, 240] },
  { id: 'split', title: 'Раздельно-комплементарное', shifts: [0, 150, 210] },
  { id: 'tetradic', title: 'Тетрада', shifts: [0, 90, 180, 270] },
]

const WHITE: RGB = { r: 255, g: 255, b: 255 }
const BLACK: RGB = { r: 0, g: 0, b: 0 }

function mix(a: RGB, b: RGB, t: number): RGB {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  }
}

export function harmonize(hex: string, id: HarmonyId): string[] {
  const color = parseColor(hex)
  if (!color) return []
  const { h, s, l } = rgbToHsl(color)

  if (id === 'mono') {
    return [l - 30, l - 15, l, l + 15, l + 30].map((lightness) =>
      formatHex(hslToRgb(h, s, clamp(lightness, 8, 92))),
    )
  }

  const item = HARMONIES.find((harmony) => harmony.id === id)
  if (!item) return []
  return item.shifts.map((shift) => formatHex(hslToRgb(h + shift, s, l)))
}

export function allHarmonies(hex: string): Harmony[] {
  return HARMONIES.map((item) => ({
    id: item.id,
    title: item.title,
    colors: harmonize(hex, item.id),
  }))
}

export function tintsAndShades(hex: string, steps = 5): Shades {
  const color = parseColor(hex)
  if (!color) return { tints: [], shades: [] }
  const tints = Array.from({ length: steps }, (_, index) =>
    formatHex(mix(color, WHITE, (steps - index) / (steps + 1))),
  )
  const shades = Array.from({ length: steps }, (_, index) =>
    formatHex(mix(color, BLACK, (index + 1) / (steps + 1))),
  )
  return { tints, shades }
}
