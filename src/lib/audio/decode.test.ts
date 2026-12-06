import { describe, expect, it } from 'vitest'
import { MAX_DURATION_SEC, MAX_FILE_BYTES, checkBuffer, checkDuration, validateAudioFile } from './decode'

const file = (overrides: Partial<{ name: string; type: string; size: number }> = {}) => ({
  name: 'song.mp3',
  type: 'audio/mpeg',
  size: 1024,
  ...overrides,
})

describe('validateAudioFile', () => {
  it('принимает mp3, wav и ogg по типу или расширению', () => {
    expect(validateAudioFile(file())).toBeNull()
    expect(validateAudioFile(file({ name: 'take.wav', type: '' }))).toBeNull()
    expect(validateAudioFile(file({ name: 'voice', type: 'audio/ogg' }))).toBeNull()
  })

  it('отклоняет не аудио', () => {
    expect(validateAudioFile(file({ name: 'photo.png', type: 'image/png' }))).toMatch(/аудиофайл/)
  })

  it('отклоняет пустой и слишком большой файл', () => {
    expect(validateAudioFile(file({ size: 0 }))).toMatch(/пустой/)
    expect(validateAudioFile(file({ size: MAX_FILE_BYTES + 1 }))).toMatch(/больше/)
  })
})

describe('checkDuration', () => {
  it('принимает нормальную длительность', () => {
    expect(checkDuration(1)).toBeNull()
    expect(checkDuration(MAX_DURATION_SEC)).toBeNull()
  })

  it('отклоняет пустую и слишком длинную запись', () => {
    expect(checkDuration(0)).toMatch(/пустая/)
    expect(checkDuration(Number.NaN)).toMatch(/пустая/)
    expect(checkDuration(MAX_DURATION_SEC + 1)).toMatch(/длинная/)
  })
})

describe('checkBuffer', () => {
  it('проверяет длительность и объём памяти', () => {
    expect(
      checkBuffer({ duration: 60, numberOfChannels: 2, sampleRate: 44100, length: 44100 * 60 }),
    ).toBeNull()
    expect(
      checkBuffer({ duration: 60, numberOfChannels: 2, sampleRate: 44100, length: 100_000_000 }),
    ).toMatch(/большая/)
    expect(
      checkBuffer({ duration: MAX_DURATION_SEC + 1, numberOfChannels: 1, sampleRate: 8000, length: 1 }),
    ).toMatch(/длинная/)
  })
})
