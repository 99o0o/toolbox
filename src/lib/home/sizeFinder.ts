import type { ClothingRow, RingRow, ShoeRow } from '@/data/sizes'
import { RINGS } from '@/data/sizes'
import { clothingRows, shoeRows, type ClothingKind, type ShoeKind } from './sizes'

function distanceToRange(value: number, [min, max]: [number, number]): number {
  if (value < min) return min - value
  if (value > max) return value - max
  return 0
}

export type ClothingMatch = {
  row: ClothingRow
  score: number
  exact: boolean
}

export function findClothingByMeasurements(
  kind: ClothingKind,
  chest: number,
  waist: number,
  hips: number,
): ClothingMatch | undefined {
  if (![chest, waist, hips].every(Number.isFinite)) return undefined
  let best: ClothingMatch | undefined
  for (const row of clothingRows(kind)) {
    const score =
      distanceToRange(chest, row.chest) +
      distanceToRange(waist, row.waist) +
      distanceToRange(hips, row.hips)
    if (!best || score < best.score) best = { row, score, exact: score === 0 }
  }
  return best
}

export type ShoeMatch = {
  row: ShoeRow
  differenceCm: number
}

export function findShoeByFootLength(kind: ShoeKind, footCm: number): ShoeMatch | undefined {
  if (!Number.isFinite(footCm)) return undefined
  let best: ShoeMatch | undefined
  for (const row of shoeRows(kind)) {
    const differenceCm = Math.abs(row.footCm - footCm)
    if (!best || differenceCm < best.differenceCm) best = { row, differenceCm }
  }
  return best
}

export type RingMatch = {
  row: RingRow
  differenceMm: number
}

function nearestRing(key: 'circumferenceMm' | 'diameterMm', value: number): RingMatch | undefined {
  if (!Number.isFinite(value)) return undefined
  let best: RingMatch | undefined
  for (const row of RINGS) {
    const differenceMm = Math.abs(row[key] - value)
    if (!best || differenceMm < best.differenceMm) best = { row, differenceMm }
  }
  return best
}

export function findRingByCircumference(value: number): RingMatch | undefined {
  return nearestRing('circumferenceMm', value)
}

export function findRingByDiameter(value: number): RingMatch | undefined {
  return nearestRing('diameterMm', value)
}
