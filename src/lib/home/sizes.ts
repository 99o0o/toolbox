import {
  MEN_CLOTHING,
  MEN_SHOES,
  RINGS,
  WOMEN_CLOTHING,
  WOMEN_SHOES,
  type ClothingRow,
  type ClothingSystem,
  type RingRow,
  type RingSystem,
  type ShoeRow,
  type ShoeSystem,
} from '@/data/sizes'

export type ClothingKind = 'women' | 'men'
export type ShoeKind = 'women' | 'men'

export function clothingRows(kind: ClothingKind): ClothingRow[] {
  return kind === 'men' ? MEN_CLOTHING : WOMEN_CLOTHING
}

export function shoeRows(kind: ShoeKind): ShoeRow[] {
  return kind === 'men' ? MEN_SHOES : WOMEN_SHOES
}

export function findClothingSize(
  kind: ClothingKind,
  system: ClothingSystem,
  value: number | string,
): ClothingRow | undefined {
  const rows = clothingRows(kind)
  if (system === 'intl') {
    const needle = String(value).trim().toLowerCase()
    if (!needle) return undefined
    return rows.find((row) => row.intl.toLowerCase() === needle)
  }
  const number = Number(value)
  if (!Number.isFinite(number)) return undefined
  return rows.find((row) => row[system] === number)
}

export function findShoeSize(
  kind: ShoeKind,
  system: ShoeSystem,
  value: number | string,
): ShoeRow | undefined {
  const number = Number(value)
  if (!Number.isFinite(number)) return undefined
  const key = system === 'foot' ? 'footCm' : system
  return shoeRows(kind).find((row) => row[key] === number)
}

export function findRing(system: RingSystem, value: number | string): RingRow | undefined {
  const number = Number(value)
  if (!Number.isFinite(number)) return undefined
  const key =
    system === 'diameter' ? 'diameterMm' : system === 'circumference' ? 'circumferenceMm' : system
  return RINGS.find((row) => row[key] === number)
}
