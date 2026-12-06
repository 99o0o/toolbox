import { getUnitCategory, type UnitCategoryId } from '@/data/units'

function toCelsius(value: number, unit: string): number {
  if (unit === 'f') return ((value - 32) * 5) / 9
  if (unit === 'k') return value - 273.15
  return value
}

function fromCelsius(value: number, unit: string): number {
  if (unit === 'f') return (value * 9) / 5 + 32
  if (unit === 'k') return value + 273.15
  return value
}

export function convertUnit(
  value: number,
  categoryId: UnitCategoryId,
  from: string,
  to: string,
): number {
  if (!Number.isFinite(value)) return Number.NaN
  const category = getUnitCategory(categoryId)
  const source = category.units.find((unit) => unit.id === from)
  const target = category.units.find((unit) => unit.id === to)
  if (!source || !target) return Number.NaN

  if (categoryId === 'temperature') {
    return fromCelsius(toCelsius(value, from), to)
  }
  return (value * source.factor) / target.factor
}
