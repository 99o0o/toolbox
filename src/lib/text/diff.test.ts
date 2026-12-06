import { describe, expect, it } from 'vitest'
import { DIFF_WORD_LIMIT, diffWords, tokenizeWords } from './diff'

describe('diffWords', () => {
  it('подсвечивает удалённое и добавленное слово', () => {
    expect(diffWords('кот сидел на окне', 'кот лежал на окне')).toEqual([
      { type: 'same', text: 'кот' },
      { type: 'remove', text: 'сидел' },
      { type: 'add', text: 'лежал' },
      { type: 'same', text: 'на окне' },
    ])
  })

  it('возвращает весь текст, если он не менялся', () => {
    expect(diffWords('раз два три', 'раз два три')).toEqual([{ type: 'same', text: 'раз два три' }])
  })

  it('работает с пустыми сторонами', () => {
    expect(diffWords('', 'новый текст')).toEqual([{ type: 'add', text: 'новый текст' }])
    expect(diffWords('старый текст', '')).toEqual([{ type: 'remove', text: 'старый текст' }])
    expect(diffWords('', '')).toEqual([])
  })

  it('не зависит от лишних пробелов и переносов', () => {
    expect(diffWords('  один\n два ', 'один   два')).toEqual([{ type: 'same', text: 'один два' }])
  })

  it('отказывается от слишком длинного текста', () => {
    const long = Array.from({ length: DIFF_WORD_LIMIT + 1 }, () => 'слово').join(' ')
    expect(() => diffWords(long, 'слово')).toThrow('too-long')
  })
})

describe('tokenizeWords', () => {
  it('делит по пробелам и пустым строкам', () => {
    expect(tokenizeWords('  a  b\nc ')).toEqual(['a', 'b', 'c'])
    expect(tokenizeWords('   ')).toEqual([])
  })
})
