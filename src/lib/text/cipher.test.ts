import { describe, expect, it } from 'vitest'
import { atbash, caesar, vigenere } from './cipher'

describe('caesar', () => {
  it('шифрует латиницу и сохраняет регистр', () => {
    expect(caesar('Hello, World!', 3)).toBe('Khoor, Zruog!')
  })

  it('расшифровывает отрицательным сдвигом', () => {
    expect(caesar(caesar('Привет', 3), -3)).toBe('Привет')
  })

  it('шифрует кириллицу', () => {
    expect(caesar('привет', 3)).toBe('тулезх')
  })

  it('не трогает цифры и знаки', () => {
    expect(caesar('123!?', 5)).toBe('123!?')
  })

  it('нормализует большой сдвиг', () => {
    expect(caesar('abc', 29)).toBe(caesar('abc', 3))
  })
})

describe('atbash', () => {
  it('переворачивает латинский алфавит', () => {
    expect(atbash('abc')).toBe('zyx')
  })

  it('обратим', () => {
    expect(atbash(atbash('Привет, мир!'))).toBe('Привет, мир!')
  })
})

describe('vigenere', () => {
  it('эталон HELLO + KEY', () => {
    expect(vigenere('HELLO', 'KEY')).toBe('RIJVS')
  })

  it('расшифровывает обратно', () => {
    expect(vigenere(vigenere('Привет, мир!', 'ключ'), 'ключ', true)).toBe('Привет, мир!')
  })

  it('пропускает знаки, не сдвигая ключ', () => {
    expect(vigenere('a-b', 'bc')).toBe('b-d')
  })

  it('требует буквенный ключ', () => {
    expect(() => vigenere('текст', '123')).toThrow('Ключ')
  })
})
