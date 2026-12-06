import { describe, expect, it } from 'vitest'
import { coinFlip, makeTeams, parseNames, randomInts } from './calc'

function sequence(values: number[]): () => number {
  let index = 0
  return () => values[index++ % values.length]
}

describe('randomizer', () => {
  it('монетка возвращает орёл или решку', () => {
    expect(coinFlip(() => 0.1)).toBe('орёл')
    expect(coinFlip(() => 0.9)).toBe('решка')
  })

  it('числа попадают в границы диапазона', () => {
    const result = randomInts(1, 6, 20, false, () => 0.999)
    expect(result.error).toBeNull()
    expect(result.values).toHaveLength(20)
    expect(result.values.every((v) => v >= 1 && v <= 6 && Number.isInteger(v))).toBe(true)
  })

  it('без повторов выдаёт уникальные числа', () => {
    const result = randomInts(1, 5, 5, true, sequence([0.1, 0.9, 0.4, 0.7, 0.2, 0.6, 0.3]))
    expect(result.error).toBeNull()
    expect(new Set(result.values).size).toBe(5)
    expect([...result.values].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5])
  })

  it('сообщает об ошибке при неверном диапазоне', () => {
    expect(randomInts(10, 1, 3, false).error).not.toBeNull()
    expect(randomInts(1, 3, 4, true).error).not.toBeNull()
  })

  it('делит имена на команды поровну', () => {
    const names = ['Аня', 'Боря', 'Вера', 'Гена', 'Даша', 'Егор', 'Женя']
    const result = makeTeams(names, 3, sequence([0.1, 0.5, 0.9, 0.3, 0.7, 0.2]))
    expect(result.error).toBeNull()
    expect(result.teams).toHaveLength(3)
    const sizes = result.teams.map((team) => team.length)
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
    expect(result.teams.flat().sort()).toEqual([...names].sort())
  })

  it('разбирает имена из запятых и переносов', () => {
    expect(parseNames('Аня, Боря\nВера,, ')).toEqual(['Аня', 'Боря', 'Вера'])
  })
})
