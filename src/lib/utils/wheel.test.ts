import { describe, expect, it } from 'vitest'
import { pickIndex, pickRandom } from './wheel'

describe('pickIndex', () => {
  it('выбирает индекс в границах', () => {
    expect(pickIndex(3, () => 0)).toBe(0)
    expect(pickIndex(3, () => 0.5)).toBe(1)
    expect(pickIndex(3, () => 0.999)).toBe(2)
    expect(pickIndex(3, () => 1)).toBe(2)
  })

  it('не выбирает из пустого списка', () => {
    expect(pickIndex(0)).toBe(-1)
    expect(pickIndex(-2)).toBe(-1)
    expect(pickIndex(2.5)).toBe(-1)
  })
})

describe('pickRandom', () => {
  it('возвращает элемент и терпит пустой список', () => {
    expect(pickRandom(['a', 'b'], () => 0.1)).toBe('a')
    expect(pickRandom(['a', 'b'], () => 0.9)).toBe('b')
    expect(pickRandom([])).toBeUndefined()
  })
})
