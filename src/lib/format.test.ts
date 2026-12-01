import { describe, expect, it } from 'vitest'
import { formatFileSize, formatMoney, formatNumber, formatPercent, parseNumber } from './format'

// Intl использует неразрывные пробелы, для сравнения приводим их к обычным
const plain = (value: string) => value.replace(/\s/g, ' ')

describe('format', () => {
  it('форматирует числа, деньги, проценты и размеры файлов', () => {
    expect(plain(formatNumber(1234567.891))).toBe('1 234 567,89')
    expect(plain(formatMoney(1234.5))).toBe('1 234,50 ₽')
    expect(plain(formatPercent(0.1234))).toBe('12,34 %')
    expect(plain(formatFileSize(1536))).toBe('1,5 КБ')
    expect(formatFileSize(512)).toBe('512 Б')
    expect(formatNumber(Number.NaN)).toBe('—')
  })

  it('разбирает ввод с пробелами и запятой', () => {
    expect(parseNumber('1 234,5')).toBe(1234.5)
    expect(parseNumber('12,50 ₽')).toBe(12.5)
    expect(Number.isNaN(parseNumber('abc'))).toBe(true)
  })
})
