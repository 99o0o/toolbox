import { describe, expect, it } from 'vitest'
import { convertUnit } from './units'

describe('convertUnit', () => {
  it('переводит длину', () => {
    expect(convertUnit(1, 'length', 'km', 'm')).toBe(1000)
    expect(convertUnit(1, 'length', 'mi', 'm')).toBeCloseTo(1609.344, 6)
    expect(convertUnit(1, 'length', 'in', 'cm')).toBeCloseTo(2.54, 6)
    expect(convertUnit(100, 'length', 'cm', 'm')).toBe(1)
  })

  it('переводит массу', () => {
    expect(convertUnit(1, 'mass', 'kg', 'g')).toBe(1000)
    expect(convertUnit(1, 'mass', 'lb', 'kg')).toBeCloseTo(0.45359237, 9)
  })

  it('переводит температуру', () => {
    expect(convertUnit(0, 'temperature', 'c', 'f')).toBe(32)
    expect(convertUnit(100, 'temperature', 'c', 'f')).toBe(212)
    expect(convertUnit(32, 'temperature', 'f', 'c')).toBe(0)
    expect(convertUnit(0, 'temperature', 'c', 'k')).toBe(273.15)
  })

  it('переводит площадь, объём и скорость', () => {
    expect(convertUnit(1, 'area', 'm2', 'cm2')).toBe(10_000)
    expect(convertUnit(1, 'volume', 'l', 'ml')).toBe(1000)
    expect(convertUnit(60, 'speed', 'kmh', 'ms')).toBeCloseTo(16.6667, 4)
  })

  it('возвращает NaN для неизвестной единицы', () => {
    expect(convertUnit(1, 'length', 'm', 'parsec')).toBeNaN()
    expect(convertUnit(Number.NaN, 'length', 'm', 'cm')).toBeNaN()
  })
})
