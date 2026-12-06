import { describe, expect, it } from 'vitest'
import { proportionalValue, solveProportion } from './proportions'

describe('solveProportion', () => {
  it('находит X в A : B = C : X', () => {
    expect(solveProportion(2, 3, 4)).toBe(6)
    expect(solveProportion(5, 10, 2)).toBe(4)
    expect(solveProportion(1, 2, 3)).toBe(6)
  })

  it('не делит на ноль', () => {
    expect(solveProportion(0, 3, 4)).toBeNaN()
    expect(solveProportion(Number.NaN, 3, 4)).toBeNaN()
  })
})

describe('proportionalValue', () => {
  it('считает прямую зависимость', () => {
    expect(proportionalValue(2, 10, 5, 'direct')).toBe(25)
    expect(proportionalValue(4, 200, 1, 'direct')).toBe(50)
  })

  it('считает обратную зависимость', () => {
    expect(proportionalValue(2, 10, 5, 'inverse')).toBe(4)
    expect(proportionalValue(4, 2, 1, 'inverse')).toBe(8)
  })

  it('не делит на ноль', () => {
    expect(proportionalValue(0, 10, 5, 'direct')).toBeNaN()
    expect(proportionalValue(2, 10, 0, 'inverse')).toBeNaN()
  })
})
