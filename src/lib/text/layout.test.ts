import { describe, expect, it } from 'vitest'
import { flipLayoutDirection, mapLayout } from './layout'

describe('mapLayout', () => {
  it('переводит английские буквы в русские', () => {
    expect(mapLayout('ghbdtn', 'en-ru')).toBe('привет')
  })

  it('переводит русские буквы в английские', () => {
    expect(mapLayout('руддщ', 'ru-en')).toBe('hello')
  })

  it('сохраняет регистр', () => {
    expect(mapLayout('Привет', 'ru-en')).toBe('Ghbdtn')
    expect(mapLayout('GHBDTN', 'en-ru')).toBe('ПРИВЕТ')
  })

  it('не трогает цифры и знаки', () => {
    expect(mapLayout('12345 !?', 'ru-en')).toBe('12345 !?')
  })

  it('возвращает исходный текст при обратном переводе', () => {
    expect(mapLayout(mapLayout('Привет, мир!', 'ru-en'), 'en-ru')).toBe('Привет, мир!')
  })

  it('меняет направление', () => {
    expect(flipLayoutDirection('ru-en')).toBe('en-ru')
    expect(flipLayoutDirection('en-ru')).toBe('ru-en')
  })
})
