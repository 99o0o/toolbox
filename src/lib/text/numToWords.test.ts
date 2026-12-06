import { describe, expect, it } from 'vitest'
import { numberToWords, pluralForm, rublesInWords } from './numToWords'

describe('numberToWords', () => {
  it('пишет эталонные числа', () => {
    expect(numberToWords(1)).toBe('один')
    expect(numberToWords(2)).toBe('два')
    expect(numberToWords(5)).toBe('пять')
    expect(numberToWords(11)).toBe('одиннадцать')
    expect(numberToWords(21)).toBe('двадцать один')
    expect(numberToWords(1000)).toBe('одна тысяча')
    expect(numberToWords(1234567)).toBe(
      'один миллион двести тридцать четыре тысячи пятьсот шестьдесят семь',
    )
  })

  it('склоняет тысячи в женском роде', () => {
    expect(numberToWords(2000)).toBe('две тысячи')
    expect(numberToWords(5000)).toBe('пять тысяч')
    expect(numberToWords(21000)).toBe('двадцать одна тысяча')
  })

  it('терпит ноль, отрицательные и нечисло', () => {
    expect(numberToWords(0)).toBe('ноль')
    expect(numberToWords(-7)).toBe('минус семь')
    expect(numberToWords(Number.NaN)).toBe('')
  })
})

describe('rublesInWords', () => {
  it('совпадает с эталонами приёмки', () => {
    expect(rublesInWords(1)).toBe('один рубль 00 копеек')
    expect(rublesInWords(2)).toBe('два рубля 00 копеек')
    expect(rublesInWords(5)).toBe('пять рублей 00 копеек')
    expect(rublesInWords(11)).toBe('одиннадцать рублей 00 копеек')
    expect(rublesInWords(21)).toBe('двадцать один рубль 00 копеек')
    expect(rublesInWords(1000)).toBe('одна тысяча рублей 00 копеек')
    expect(rublesInWords(1234567.89)).toBe(
      'один миллион двести тридцать четыре тысячи пятьсот шестьдесят семь рублей 89 копеек',
    )
  })

  it('склоняет копейки и сохраняет ведущий ноль', () => {
    expect(rublesInWords(1.01)).toBe('один рубль 01 копейка')
    expect(rublesInWords(2.02)).toBe('два рубля 02 копейки')
    expect(rublesInWords(5.11)).toBe('пять рублей 11 копеек')
    expect(rublesInWords(21.21)).toBe('двадцать один рубль 21 копейка')
  })

  it('округляет до копеек и поддерживает минус', () => {
    expect(rublesInWords(10.005)).toBe('десять рублей 01 копейка')
    expect(rublesInWords(-1.5)).toBe('минус один рубль 50 копеек')
    expect(rublesInWords(Number.NaN)).toBe('')
  })
})

describe('pluralForm', () => {
  it('выбирает форму по последним цифрам', () => {
    expect(pluralForm(1, ['рубль', 'рубля', 'рублей'])).toBe('рубль')
    expect(pluralForm(2, ['рубль', 'рубля', 'рублей'])).toBe('рубля')
    expect(pluralForm(5, ['рубль', 'рубля', 'рублей'])).toBe('рублей')
    expect(pluralForm(11, ['рубль', 'рубля', 'рублей'])).toBe('рублей')
    expect(pluralForm(21, ['рубль', 'рубля', 'рублей'])).toBe('рубль')
    expect(pluralForm(112, ['рубль', 'рубля', 'рублей'])).toBe('рублей')
  })
})
