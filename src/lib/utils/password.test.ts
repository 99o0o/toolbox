import { describe, expect, it } from 'vitest'
import { generatePassword, passwordStrength } from './password'

const BASE = {
  length: 16,
  lowercase: true,
  uppercase: true,
  digits: true,
  symbols: false,
  avoidSimilar: false,
}

describe('generatePassword', () => {
  it('делает пароль нужной длины и набора', () => {
    const password = generatePassword(BASE, () => 0)
    expect(password).toHaveLength(16)
    expect(password).toMatch(/^[a-zA-Z0-9]+$/)
    expect(password).toMatch(/[a-z]/)
    expect(password).toMatch(/[A-Z]/)
    expect(password).toMatch(/\d/)
  })

  it('добавляет символы, если включены', () => {
    const password = generatePassword({ ...BASE, symbols: true }, () => 1)
    expect(password).toMatch(/[!@#$%^&*()-_=+[\]{};:,.?/|~]/)
  })

  it('исключает похожие символы', () => {
    const password = generatePassword({ ...BASE, avoidSimilar: true, symbols: false }, () => 0)
    expect(password).not.toMatch(/[il1Lo0O]/)
  })

  it('не даёт пустой набор и ограничивает длину', () => {
    expect(() =>
      generatePassword({ ...BASE, lowercase: false, uppercase: false, digits: false, symbols: false }),
    ).toThrow('хотя бы один')
    expect(generatePassword({ ...BASE, length: 2 }, () => 0)).toHaveLength(8)
    expect(generatePassword({ ...BASE, length: 100 }, () => 0)).toHaveLength(64)
  })
})

describe('passwordStrength', () => {
  it('оценивает надёжность', () => {
    expect(passwordStrength('').label).toBe('—')
    expect(passwordStrength('12345678').label).toBe('Слабый')
    expect(passwordStrength('Tr0ub4dor&3xyz').label).toBe('Надёжный')
  })
})
