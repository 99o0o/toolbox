import { describe, expect, it } from 'vitest'
import { countText } from './stats'

describe('countText', () => {
  it('считает символы, слова и строки', () => {
    expect(countText('привет мир')).toEqual({
      chars: 10,
      charsNoSpaces: 9,
      words: 2,
      lines: 1,
    })
  })

  it('терпит пустую строку и лишние пробелы', () => {
    expect(countText('')).toEqual({ chars: 0, charsNoSpaces: 0, words: 0, lines: 0 })
    expect(countText('  один   два  ').words).toBe(2)
    expect(countText('a\n\nb').lines).toBe(3)
  })

  it('считает эмодзи как один символ', () => {
    expect(countText('🙂').chars).toBe(1)
  })
})
