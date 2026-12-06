export type ClothingSystem = 'ru' | 'eu' | 'us' | 'uk' | 'intl'
export type ShoeSystem = 'ru' | 'eu' | 'us' | 'uk' | 'foot'
export type RingSystem = 'diameter' | 'circumference' | 'us' | 'eu'

export type ClothingRow = {
  ru: number
  eu: number
  us: number
  uk: number
  intl: string
  chest: [number, number]
  waist: [number, number]
  hips: [number, number]
}

export type ShoeRow = {
  ru: number
  eu: number
  us: number
  uk: number
  footCm: number
}

export type RingRow = {
  diameterMm: number
  circumferenceMm: number
  us: number
  eu: number
}

export const WOMEN_CLOTHING: ClothingRow[] = [
  { ru: 40, eu: 34, us: 4, uk: 8, intl: 'XS', chest: [78, 82], waist: [60, 64], hips: [86, 90] },
  { ru: 42, eu: 36, us: 6, uk: 10, intl: 'S', chest: [82, 86], waist: [64, 68], hips: [90, 94] },
  { ru: 44, eu: 38, us: 8, uk: 12, intl: 'S', chest: [86, 90], waist: [68, 72], hips: [94, 98] },
  { ru: 46, eu: 40, us: 10, uk: 14, intl: 'M', chest: [90, 94], waist: [72, 76], hips: [98, 102] },
  { ru: 48, eu: 42, us: 12, uk: 16, intl: 'L', chest: [94, 98], waist: [76, 80], hips: [102, 106] },
  { ru: 50, eu: 44, us: 14, uk: 18, intl: 'L', chest: [98, 102], waist: [80, 84], hips: [106, 110] },
  { ru: 52, eu: 46, us: 16, uk: 20, intl: 'XL', chest: [102, 106], waist: [84, 88], hips: [110, 114] },
  { ru: 54, eu: 48, us: 18, uk: 22, intl: 'XXL', chest: [106, 110], waist: [88, 92], hips: [114, 118] },
  { ru: 56, eu: 50, us: 20, uk: 24, intl: 'XXL', chest: [110, 114], waist: [92, 96], hips: [118, 122] },
]

export const MEN_CLOTHING: ClothingRow[] = [
  { ru: 44, eu: 44, us: 34, uk: 34, intl: 'XS', chest: [86, 90], waist: [74, 78], hips: [92, 96] },
  { ru: 46, eu: 46, us: 36, uk: 36, intl: 'S', chest: [90, 94], waist: [78, 82], hips: [96, 100] },
  { ru: 48, eu: 48, us: 38, uk: 38, intl: 'M', chest: [94, 98], waist: [82, 86], hips: [100, 104] },
  { ru: 50, eu: 50, us: 40, uk: 40, intl: 'M', chest: [98, 102], waist: [86, 90], hips: [104, 108] },
  { ru: 52, eu: 52, us: 42, uk: 42, intl: 'L', chest: [102, 106], waist: [90, 94], hips: [108, 112] },
  { ru: 54, eu: 54, us: 44, uk: 44, intl: 'XL', chest: [106, 110], waist: [94, 98], hips: [112, 116] },
  { ru: 56, eu: 56, us: 46, uk: 46, intl: 'XXL', chest: [110, 114], waist: [98, 102], hips: [116, 120] },
]

export const WOMEN_SHOES: ShoeRow[] = [
  { ru: 35, eu: 35, us: 5, uk: 3, footCm: 22.5 },
  { ru: 36, eu: 36, us: 6, uk: 3.5, footCm: 23 },
  { ru: 37, eu: 37, us: 6.5, uk: 4, footCm: 23.5 },
  { ru: 38, eu: 38, us: 7.5, uk: 5, footCm: 24.2 },
  { ru: 39, eu: 39, us: 8.5, uk: 6, footCm: 24.8 },
  { ru: 40, eu: 40, us: 9, uk: 6.5, footCm: 25.5 },
  { ru: 41, eu: 41, us: 10, uk: 7.5, footCm: 26.2 },
  { ru: 42, eu: 42, us: 11, uk: 8, footCm: 26.8 },
]

export const MEN_SHOES: ShoeRow[] = [
  { ru: 39, eu: 39, us: 6.5, uk: 6, footCm: 24.5 },
  { ru: 40, eu: 40, us: 7, uk: 6.5, footCm: 25.2 },
  { ru: 41, eu: 41, us: 8, uk: 7.5, footCm: 26 },
  { ru: 42, eu: 42, us: 8.5, uk: 8, footCm: 26.7 },
  { ru: 43, eu: 43, us: 9.5, uk: 9, footCm: 27.5 },
  { ru: 44, eu: 44, us: 10, uk: 9.5, footCm: 28.2 },
  { ru: 45, eu: 45, us: 11, uk: 10.5, footCm: 29 },
  { ru: 46, eu: 46, us: 12, uk: 11.5, footCm: 29.8 },
]

export const RINGS: RingRow[] = [
  { diameterMm: 15, circumferenceMm: 47.1, us: 4, eu: 47 },
  { diameterMm: 15.5, circumferenceMm: 48.7, us: 4.5, eu: 49 },
  { diameterMm: 16, circumferenceMm: 50.3, us: 5, eu: 50 },
  { diameterMm: 16.5, circumferenceMm: 51.8, us: 6, eu: 52 },
  { diameterMm: 17, circumferenceMm: 53.4, us: 6.5, eu: 53 },
  { diameterMm: 17.5, circumferenceMm: 55, us: 7, eu: 55 },
  { diameterMm: 18, circumferenceMm: 56.5, us: 7.5, eu: 57 },
  { diameterMm: 18.5, circumferenceMm: 58.1, us: 8, eu: 58 },
  { diameterMm: 19, circumferenceMm: 59.7, us: 8.5, eu: 60 },
  { diameterMm: 19.5, circumferenceMm: 61.3, us: 9, eu: 61 },
  { diameterMm: 20, circumferenceMm: 62.8, us: 10, eu: 63 },
  { diameterMm: 20.5, circumferenceMm: 64.4, us: 10.5, eu: 64 },
  { diameterMm: 21, circumferenceMm: 66, us: 11, eu: 66 },
  { diameterMm: 21.5, circumferenceMm: 67.5, us: 12, eu: 68 },
  { diameterMm: 22, circumferenceMm: 69.1, us: 12.5, eu: 69 },
]
