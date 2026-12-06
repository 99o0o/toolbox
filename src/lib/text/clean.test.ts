import { describe, expect, it } from 'vitest'
import { changeCase, cleanText, removeInvisible, type CleanOptions } from './clean'

const ALL: CleanOptions = {
  collapseSpaces: true,
  removeEmptyLines: true,
  removeDuplicates: true,
  removeInvisible: true,
}

describe('cleanText', () => {
  it('схлопывает лишние пробелы и обрезает края строк', () => {
    expect(cleanText('  привет   мир \n  как\tдела ', { ...ALL, removeEmptyLines: false })).toBe(
      'привет мир\nкак дела',
    )
  })

  it('удаляет пустые строки', () => {
    expect(cleanText('один\n\n\nдва\n  \nтри', ALL)).toBe('один\nдва\nтри')
  })

  it('убирает дубликаты непустых строк, сохраняя пустые', () => {
    expect(
      cleanText('кот\nсобака\nкот\n\nсобака', {
        ...ALL,
        removeEmptyLines: false,
      }),
    ).toBe('кот\nсобака\n')
  })

  it('вырезает невидимые символы', () => {
    const text = 'при\u200bвет\u00ad!\ufeff'
    expect(removeInvisible(text)).toBe('привет!')
    expect(cleanText(text, { ...ALL, collapseSpaces: false })).toBe('привет!')
  })

  it('нормализует переводы строк', () => {
    expect(cleanText('a\r\nb\rc', { ...ALL, collapseSpaces: false })).toBe('a\nb\nc')
  })
})

describe('changeCase', () => {
  it('меняет регистр четырьмя способами', () => {
    expect(changeCase('привет мир', 'upper')).toBe('ПРИВЕТ МИР')
    expect(changeCase('ПРИВЕТ МИР', 'lower')).toBe('привет мир')
    expect(changeCase('привет. как дела? хорошо!', 'sentence')).toBe('Привет. Как дела? Хорошо!')
    expect(changeCase('привет мир', 'title')).toBe('Привет Мир')
  })

  it('не ломает пустую строку и кириллицу', () => {
    expect(changeCase('', 'sentence')).toBe('')
    expect(changeCase('ёлка. ёж', 'sentence')).toBe('Ёлка. Ёж')
  })
})
