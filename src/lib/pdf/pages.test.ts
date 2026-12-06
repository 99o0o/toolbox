import { describe, expect, it } from 'vitest'
import {
  invertSelection,
  moveDown,
  moveItem,
  moveUp,
  removeItem,
  selectAll,
  selectedInOrder,
} from './pages'

describe('moveItem', () => {
  it('переставляет элемент вперёд и назад', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
  })

  it('не трогает список на границах и при равных индексах', () => {
    expect(moveUp(['a', 'b'], 0)).toEqual(['a', 'b'])
    expect(moveDown(['a', 'b'], 1)).toEqual(['a', 'b'])
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b'])
    expect(moveItem(['a', 'b'], -1, 5)).toEqual(['a', 'b'])
  })

  it('не меняет исходный массив', () => {
    const source = ['a', 'b']
    moveItem(source, 0, 1)
    expect(source).toEqual(['a', 'b'])
  })
})

describe('removeItem', () => {
  it('удаляет страницу по номеру', () => {
    expect(removeItem([1, 2, 3], 2)).toEqual([1, 3])
    expect(removeItem([1, 2, 3], 9)).toEqual([1, 2, 3])
  })
})

describe('выбор страниц', () => {
  it('выбирает все и инвертирует', () => {
    expect([...selectAll([1, 2, 3])]).toEqual([1, 2, 3])
    expect([...invertSelection([1, 2, 3], new Set([2]))]).toEqual([1, 3])
    expect([...invertSelection([1, 2, 3], new Set([1, 2, 3]))]).toEqual([])
  })

  it('отдаёт выбранные страницы в заданном порядке', () => {
    expect(selectedInOrder([3, 1, 2], new Set([1, 3]))).toEqual([3, 1])
    expect(selectedInOrder([], new Set([1]))).toEqual([])
  })
})
