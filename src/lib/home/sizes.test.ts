import { describe, expect, it } from 'vitest'
import { findClothingSize, findRing, findShoeSize } from './sizes'

describe('findClothingSize', () => {
  it('находит женский размер по RU, EU и INT', () => {
    expect(findClothingSize('women', 'ru', 46)?.eu).toBe(40)
    expect(findClothingSize('women', 'eu', 42)?.ru).toBe(48)
    expect(findClothingSize('women', 'intl', 'l')?.ru).toBe(48)
  })

  it('находит мужской размер по US', () => {
    expect(findClothingSize('men', 'us', 40)?.ru).toBe(50)
    expect(findClothingSize('men', 'uk', 46)?.intl).toBe('XXL')
  })

  it('не находит пустой или неизвестный размер', () => {
    expect(findClothingSize('women', 'ru', '')).toBeUndefined()
    expect(findClothingSize('women', 'ru', 999)).toBeUndefined()
  })
})

describe('findShoeSize', () => {
  it('находит обувь по RU и длине стопы', () => {
    expect(findShoeSize('men', 'ru', 42)?.eu).toBe(42)
    expect(findShoeSize('women', 'foot', 23.5)?.ru).toBe(37)
    expect(findShoeSize('men', 'us', 10)?.uk).toBe(9.5)
  })
})

describe('findRing', () => {
  it('находит кольцо по диаметру и обхвату', () => {
    expect(findRing('diameter', 17.5)?.us).toBe(7)
    expect(findRing('circumference', 53.4)?.eu).toBe(53)
    expect(findRing('us', 8)?.diameterMm).toBe(18.5)
  })
})
