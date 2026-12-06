import { describe, expect, it } from 'vitest'
import {
  EMPTY_TAGS,
  mapPicture,
  mapTags,
  toBytes,
  validateMp3,
  validateYear,
} from './tags'

describe('mapTags', () => {
  it('переносит основные поля', () => {
    const tags = mapTags({
      title: '  Название ',
      artist: 'Исполнитель',
      album: 'Альбом',
      year: 2024,
      genre: 'Рок',
    })
    expect(tags).toMatchObject({
      title: 'Название',
      artist: 'Исполнитель',
      album: 'Альбом',
      year: '2024',
      genre: 'Рок',
      picture: null,
    })
  })

  it('склеивает массивы жанров', () => {
    expect(mapTags({ genre: ['Рок', 'Поп'] }).genre).toBe('Рок, Поп')
  })

  it('возвращает пустые теги для null и мусора', () => {
    expect(mapTags(null)).toEqual(EMPTY_TAGS)
    expect(mapTags({ title: {}, artist: [], year: Number.NaN })).toEqual(EMPTY_TAGS)
  })

  it('читает обложку из массива байтов', () => {
    const tags = mapTags({
      picture: { data: [1, 2, 3], format: 'image/png' },
    })
    expect(tags.picture?.mime).toBe('image/png')
    expect(Array.from(tags.picture?.data ?? [])).toEqual([1, 2, 3])
  })

  it('подставляет image/jpeg для неизвестного формата', () => {
    expect(mapPicture({ data: new Uint8Array([9]), format: 'png' })?.mime).toBe('image/jpeg')
  })

  it('игнорирует пустую обложку', () => {
    expect(mapPicture({ data: [], format: 'image/png' })).toBeNull()
    expect(mapPicture({ data: [1], format: 'image/png' })).not.toBeNull()
    expect(mapPicture(null)).toBeNull()
  })
})

describe('toBytes', () => {
  it('принимает Uint8Array, ArrayBuffer и массив', () => {
    expect(Array.from(toBytes(new Uint8Array([1, 2])) ?? [])).toEqual([1, 2])
    expect(Array.from(toBytes(new Uint8Array([3, 4]).buffer) ?? [])).toEqual([3, 4])
    expect(Array.from(toBytes([5, 6]) ?? [])).toEqual([5, 6])
  })

  it('возвращает null для неподходящих значений', () => {
    expect(toBytes('abc')).toBeNull()
    expect(toBytes([1, 'x'])).toBeNull()
    expect(toBytes([])).toBeNull()
  })
})

describe('validateMp3', () => {
  it('принимает MP3 по типу или расширению', () => {
    expect(validateMp3({ name: 'song.mp3', type: '', size: 100 })).toBeNull()
    expect(validateMp3({ name: 'song', type: 'audio/mpeg', size: 100 })).toBeNull()
  })

  it('отклоняет чужие форматы и пустой файл', () => {
    expect(validateMp3({ name: 'song.wav', type: 'audio/wav', size: 100 })).toContain('MP3')
    expect(validateMp3({ name: 'song.mp3', type: 'audio/mpeg', size: 0 })).toBe('Файл пустой.')
  })
})

describe('validateYear', () => {
  it('проверяет четыре цифры', () => {
    expect(validateYear('')).toBeNull()
    expect(validateYear('2024')).toBeNull()
    expect(validateYear('24')).toContain('четыре')
    expect(validateYear('20245')).toContain('четыре')
    expect(validateYear('abcd')).toContain('четыре')
  })
})
