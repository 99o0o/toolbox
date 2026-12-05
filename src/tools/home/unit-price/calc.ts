export type Unit = 'г' | 'кг' | 'мл' | 'л' | 'шт'
export type Dimension = 'mass' | 'volume' | 'count'

export const UNIT_OPTIONS: Unit[] = ['г', 'кг', 'мл', 'л', 'шт']

const UNIT_DIMENSION: Record<Unit, Dimension> = {
  г: 'mass',
  кг: 'mass',
  мл: 'volume',
  л: 'volume',
  шт: 'count',
}

/** Количество в базовых единицах: кг, л или шт. */
export function toBaseQuantity(quantity: number, unit: Unit): number {
  if (unit === 'г' || unit === 'мл') return quantity / 1000
  return quantity
}

export type UnitPrice = {
  perBase: number
  dimension: Dimension
}

export function pricePerBase(price: number, quantity: number, unit: Unit): UnitPrice {
  const dimension = UNIT_DIMENSION[unit]
  if (!(quantity > 0)) return { perBase: Number.NaN, dimension }
  return { perBase: price / toBaseQuantity(quantity, unit), dimension }
}

export type Comparison = {
  cheaper: 'a' | 'b' | 'tie' | null
  /** На сколько процентов дешёвый вариант дешевле дорогого. */
  diffPercent: number
}

export function compareUnitPrices(a: UnitPrice, b: UnitPrice): Comparison {
  if (a.dimension !== b.dimension) return { cheaper: null, diffPercent: Number.NaN }
  if (!Number.isFinite(a.perBase) || !Number.isFinite(b.perBase)) {
    return { cheaper: null, diffPercent: Number.NaN }
  }
  if (a.perBase === b.perBase) return { cheaper: 'tie', diffPercent: 0 }
  const low = Math.min(a.perBase, b.perBase)
  const high = Math.max(a.perBase, b.perBase)
  return {
    cheaper: a.perBase < b.perBase ? 'a' : 'b',
    diffPercent: ((high - low) / high) * 100,
  }
}

export function baseUnitLabel(dimension: Dimension): string {
  if (dimension === 'mass') return 'кг'
  if (dimension === 'volume') return 'л'
  return 'шт'
}
