import { describe, expect, it } from 'vitest'
import {
  joinParts,
  numberParts,
  parseDelimiter,
  splitByDelimiter,
  splitByLength,
} from './split'

const OPTS = { trim: true, dropEmpty: true }

describe('splitByLength', () => {
  it('режет по символам и не теряет хвост', () => {
    expect(splitByLength('abcdef', 2)).toEqual(['ab', 'cd', 'ef'])
    expect(splitByLength('abcdefg', 3)).toEqual(['abc', 'def', 'g'])
    expect(splitByLength('abc', 10)).toEqual(['abc'])
  })

  it('терпит пустой текст и нулевую длину', () => {
    expect(splitByLength('', 5)).toEqual([])
    expect(splitByLength('abc', 0)).toEqual([])
    expect(splitByLength('abc', Number.NaN)).toEqual([])
  })

  it('не разрывает эмодзи', () => {
    expect(splitByLength('🙂🙂🙂', 2)).toEqual(['🙂🙂', '🙂'])
  })
})

describe('splitByDelimiter', () => {
  it('делит по строке, обрезает и убирает пустые части', () => {
    expect(splitByDelimiter('a, b,, c', ',', OPTS)).toEqual(['a', 'b', 'c'])
  })

  it('сохраняет пустые части, если попросили', () => {
    expect(splitByDelimiter('a,,b', ',', { ...OPTS, dropEmpty: false })).toEqual(['a', '', 'b'])
  })

  it('понимает перенос строки', () => {
    expect(splitByDelimiter('один\nдва', '\n', OPTS)).toEqual(['один', 'два'])
  })

  it('пустой разделитель не режет текст', () => {
    expect(splitByDelimiter('abc', '', OPTS)).toEqual(['abc'])
  })
})

describe('parseDelimiter', () => {
  it('превращает \\n и \\t в реальные символы', () => {
    expect(parseDelimiter('\\n')).toBe('\n')
    expect(parseDelimiter('\\t')).toBe('\t')
    expect(parseDelimiter(' | ')).toBe(' | ')
  })
})

describe('numberParts и joinParts', () => {
  it('нумерует и склеивает части', () => {
    expect(numberParts(['a', 'b'])).toEqual(['1/2. a', '2/2. b'])
    expect(joinParts(['a', 'b'])).toBe('a\n\nb')
  })
})
