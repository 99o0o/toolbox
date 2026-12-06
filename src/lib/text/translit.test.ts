import { describe, expect, it } from 'vitest'
import { translit } from './translit'

describe('translit ru → lat', () => {
  it('ГОСТ 7.79-2000: привет, мир', () => {
    expect(translit('Привет, мир!', 'gost', 'ru-lat')).toBe('Privet, mir!')
  })

  it('упрощённая схема: привет, мир', () => {
    expect(translit('Привет, мир!', 'simple', 'ru-lat')).toBe('Privet, mir!')
  })

  it('заглавные диграфы', () => {
    expect(translit('ЖУК', 'gost', 'ru-lat')).toBe('ZHUK')
    expect(translit('Ёлка', 'gost', 'ru-lat')).toBe('Yolka')
  })

  it('различия схем', () => {
    expect(translit('щука', 'gost', 'ru-lat')).toBe('shhuka')
    expect(translit('щука', 'simple', 'ru-lat')).toBe('shchuka')
    expect(translit('хлеб', 'gost', 'ru-lat')).toBe('xleb')
    expect(translit('хлеб', 'simple', 'ru-lat')).toBe('khleb')
  })

  it('оставляет латиницу и знаки как есть', () => {
    expect(translit('Привет, 2026!', 'gost', 'ru-lat')).toBe('Privet, 2026!')
  })
})

describe('translit lat → ru', () => {
  it('ГОСТ: обратный пересчёт', () => {
    expect(translit('Privet, mir!', 'gost', 'lat-ru')).toBe('Привет, мир!')
  })

  it('упрощённая схема: обратный пересчёт', () => {
    expect(translit('Privet, mir!', 'simple', 'lat-ru')).toBe('Привет, мир!')
  })

  it('диграфы и заглавные', () => {
    expect(translit('ZHUK', 'gost', 'lat-ru')).toBe('ЖУК')
    expect(translit('Yolka', 'gost', 'lat-ru')).toBe('Ёлка')
  })

  it('пустая строка', () => {
    expect(translit('', 'gost', 'ru-lat')).toBe('')
    expect(translit('', 'gost', 'lat-ru')).toBe('')
  })
})
