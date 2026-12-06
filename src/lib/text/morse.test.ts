import { describe, expect, it } from 'vitest'
import { decodeMorse, encodeMorse } from './morse'

describe('morse', () => {
  it('кодирует латиницу', () => {
    expect(encodeMorse('SOS', 'lat')).toBe('... --- ...')
  })

  it('кодирует кириллицу и слова', () => {
    expect(encodeMorse('Привет мир', 'ru')).toBe('.--. .-. .. .-- . - / -- .. .-.')
  })

  it('декодирует латиницу', () => {
    expect(decodeMorse('... --- ...', 'lat')).toBe('SOS')
  })

  it('декодирует кириллицу', () => {
    expect(decodeMorse('.--. .-. .. .-- . - / -- .. .-.', 'ru')).toBe('ПРИВЕТ МИР')
  })

  it('поддерживает цифры и знаки', () => {
    expect(encodeMorse('2026!', 'lat')).toBe('..--- ----- ..--- -.... -.-.--')
    expect(decodeMorse('..--- ----- ..--- -.... -.-.--', 'lat')).toBe('2026!')
  })

  it('помечает неизвестный код', () => {
    expect(decodeMorse('........', 'lat')).toBe('?')
  })
})
