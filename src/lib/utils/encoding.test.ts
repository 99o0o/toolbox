import { describe, expect, it } from 'vitest'
import {
  dateToUnix,
  fromBase64,
  sha256Hex,
  toBase64,
  unixToDate,
  uuidV4,
} from './encoding'

describe('Base64', () => {
  it('кодирует и декодирует кириллицу и эмодзи', () => {
    expect(toBase64('Привет')).toBe('0J/RgNC40LLQtdGC')
    expect(fromBase64('0J/RgNC40LLQtdGC')).toBe('Привет')
    expect(fromBase64(toBase64('🙂 тест'))).toBe('🙂 тест')
  })

  it('терпит пробелы и падает на мусоре', () => {
    expect(fromBase64('0J/RgNC4 0LLQtdGC')).toBe('Привет')
    expect(() => fromBase64('%%%')).toThrow()
  })
})

describe('SHA-256 и UUID', () => {
  it('считает эталонный хеш', async () => {
    expect(await sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('делает UUID v4', () => {
    expect(uuidV4()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })
})

describe('Unix-время', () => {
  it('переводит секунды и миллисекунды', () => {
    expect(unixToDate(0).toISOString()).toBe('1970-01-01T00:00:00.000Z')
    expect(unixToDate(0, 'ms').toISOString()).toBe('1970-01-01T00:00:00.000Z')
    expect(dateToUnix(new Date('2026-01-01T00:00:00Z'))).toBe(1767225600)
    expect(dateToUnix(new Date('2026-01-01T00:00:00Z'), 'ms')).toBe(1767225600000)
  })
})
