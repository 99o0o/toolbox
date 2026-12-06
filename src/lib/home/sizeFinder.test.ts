import { describe, expect, it } from 'vitest'
import {
  findClothingByMeasurements,
  findRingByCircumference,
  findRingByDiameter,
  findShoeByFootLength,
} from './sizeFinder'

describe('findClothingByMeasurements', () => {
  it('находит женский размер, когда все мерки в диапазоне', () => {
    const match = findClothingByMeasurements('women', 96, 78, 104)
    expect(match?.row.ru).toBe(48)
    expect(match?.exact).toBe(true)
  })

  it('находит мужской размер', () => {
    expect(findClothingByMeasurements('men', 100, 88, 106)?.row.ru).toBe(50)
  })

  it('выбирает ближайший размер между диапазонами', () => {
    expect(findClothingByMeasurements('women', 91, 73, 99)?.row.ru).toBe(46)
  })

  it('не считает пустые мерки', () => {
    expect(findClothingByMeasurements('women', Number.NaN, 70, 100)).toBeUndefined()
  })
})

describe('findShoeByFootLength', () => {
  it('находит ближайшую обувь по длине стопы', () => {
    const match = findShoeByFootLength('men', 27)
    expect(match?.row.ru).toBe(42)
    expect(match?.differenceCm).toBeCloseTo(0.3, 6)
  })

  it('женская стопа 23,4 см ближе к 37', () => {
    expect(findShoeByFootLength('women', 23.4)?.row.ru).toBe(37)
  })
})

describe('findRingByCircumference', () => {
  it('находит кольцо по обхвату и диаметру', () => {
    expect(findRingByCircumference(55.2)?.row.diameterMm).toBe(17.5)
    expect(findRingByDiameter(18.1)?.row.circumferenceMm).toBe(56.5)
  })
})
