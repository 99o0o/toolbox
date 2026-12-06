export type UnitCategoryId =
  | 'length'
  | 'mass'
  | 'temperature'
  | 'area'
  | 'volume'
  | 'speed'

export type UnitDef = {
  id: string
  title: string
  short: string
  /** Множитель к базовой единице категории. */
  factor: number
}

export type UnitCategory = {
  id: UnitCategoryId
  title: string
  units: UnitDef[]
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    title: 'Длина',
    units: [
      { id: 'mm', title: 'Миллиметр', short: 'мм', factor: 0.001 },
      { id: 'cm', title: 'Сантиметр', short: 'см', factor: 0.01 },
      { id: 'm', title: 'Метр', short: 'м', factor: 1 },
      { id: 'km', title: 'Километр', short: 'км', factor: 1000 },
      { id: 'in', title: 'Дюйм', short: 'in', factor: 0.0254 },
      { id: 'ft', title: 'Фут', short: 'ft', factor: 0.3048 },
      { id: 'yd', title: 'Ярд', short: 'yd', factor: 0.9144 },
      { id: 'mi', title: 'Миля', short: 'mi', factor: 1609.344 },
    ],
  },
  {
    id: 'mass',
    title: 'Масса',
    units: [
      { id: 'mg', title: 'Миллиграмм', short: 'мг', factor: 0.000001 },
      { id: 'g', title: 'Грамм', short: 'г', factor: 0.001 },
      { id: 'kg', title: 'Килограмм', short: 'кг', factor: 1 },
      { id: 't', title: 'Тонна', short: 'т', factor: 1000 },
      { id: 'lb', title: 'Фунт', short: 'lb', factor: 0.45359237 },
      { id: 'oz', title: 'Унция', short: 'oz', factor: 0.028349523125 },
    ],
  },
  {
    id: 'temperature',
    title: 'Температура',
    units: [
      { id: 'c', title: 'Цельсий', short: '°C', factor: 1 },
      { id: 'f', title: 'Фаренгейт', short: '°F', factor: 1 },
      { id: 'k', title: 'Кельвин', short: 'K', factor: 1 },
    ],
  },
  {
    id: 'area',
    title: 'Площадь',
    units: [
      { id: 'cm2', title: 'Сантиметр²', short: 'см²', factor: 0.0001 },
      { id: 'm2', title: 'Метр²', short: 'м²', factor: 1 },
      { id: 'km2', title: 'Километр²', short: 'км²', factor: 1_000_000 },
      { id: 'ha', title: 'Гектар', short: 'га', factor: 10_000 },
      { id: 'acre', title: 'Акр', short: 'ac', factor: 4046.8564224 },
      { id: 'ft2', title: 'Фут²', short: 'ft²', factor: 0.09290304 },
    ],
  },
  {
    id: 'volume',
    title: 'Объём',
    units: [
      { id: 'ml', title: 'Миллилитр', short: 'мл', factor: 0.001 },
      { id: 'l', title: 'Литр', short: 'л', factor: 1 },
      { id: 'm3', title: 'Метр³', short: 'м³', factor: 1000 },
      { id: 'cm3', title: 'Сантиметр³', short: 'см³', factor: 0.001 },
      { id: 'gal', title: 'Галлон США', short: 'gal', factor: 3.785411784 },
      { id: 'floz', title: 'Унция жидкости', short: 'fl oz', factor: 0.0295735295625 },
    ],
  },
  {
    id: 'speed',
    title: 'Скорость',
    units: [
      { id: 'ms', title: 'Метр в секунду', short: 'м/с', factor: 1 },
      { id: 'kmh', title: 'Километр в час', short: 'км/ч', factor: 1 / 3.6 },
      { id: 'mph', title: 'Миля в час', short: 'mph', factor: 0.44704 },
      { id: 'knot', title: 'Узел', short: 'уз', factor: 0.514444 },
    ],
  },
]

export function getUnitCategory(id: UnitCategoryId): UnitCategory {
  return UNIT_CATEGORIES.find((category) => category.id === id) ?? UNIT_CATEGORIES[0]
}
