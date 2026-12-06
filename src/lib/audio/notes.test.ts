import { describe, expect, it } from 'vitest'
import {
  NOTE_NAMES,
  PIANO_KEYBOARD,
  buildOctave,
  clampOctave,
  isBlackKey,
  midiFromNote,
  noteForKeyCode,
  noteFrequency,
} from './notes'

describe('noteFrequency', () => {
  it('даёт эталонные частоты', () => {
    expect(noteFrequency(69)).toBe(440)
    expect(noteFrequency(60)).toBeCloseTo(261.63, 2)
    expect(noteFrequency(72)).toBeCloseTo(523.25, 2)
  })

  it('удваивает частоту через октаву', () => {
    expect(noteFrequency(81) / noteFrequency(69)).toBeCloseTo(2)
  })
})

describe('midiFromNote', () => {
  it('переводит ноту и октаву в MIDI', () => {
    expect(midiFromNote('C', 4)).toBe(60)
    expect(midiFromNote('A', 4)).toBe(69)
    expect(midiFromNote('C', 5)).toBe(72)
    expect(midiFromNote('B', 3)).toBe(59)
  })

  it('возвращает NaN для неизвестной ноты', () => {
    expect(midiFromNote('H', 4)).toBeNaN()
  })
})

describe('buildOctave', () => {
  it('строит 12 клавиш с частотами', () => {
    const keys = buildOctave(4)
    expect(keys).toHaveLength(12)
    expect(keys[0].name).toBe('C')
    expect(keys[0].frequency).toBeCloseTo(261.63, 2)
    expect(keys[11].name).toBe('B')
    expect(keys[11].frequency).toBeCloseTo(493.88, 2)
  })

  it('помечает чёрные клавиши', () => {
    const keys = buildOctave(4)
    expect(keys.filter((key) => key.black)).toHaveLength(5)
    expect(isBlackKey('C#')).toBe(true)
    expect(isBlackKey('C')).toBe(false)
  })

  it('ограничивает октаву диапазоном 2–6', () => {
    expect(clampOctave(0)).toBe(2)
    expect(clampOctave(9)).toBe(6)
    expect(clampOctave(4.4)).toBe(4)
    expect(buildOctave(9)[0].midi).toBe(midiFromNote('C', 6))
  })
})

describe('PIANO_KEYBOARD', () => {
  it('сопоставляет 12 клавиш QWERTY нотам по порядку', () => {
    expect(PIANO_KEYBOARD.map((item) => item.key)).toEqual([
      'Q',
      'W',
      'E',
      'R',
      'T',
      'Y',
      'U',
      'I',
      'O',
      'P',
      '[',
      ']',
    ])
    expect(PIANO_KEYBOARD.map((item) => item.note)).toEqual([...NOTE_NAMES])
  })

  it('находит ноту по физическому коду клавиши', () => {
    expect(noteForKeyCode('KeyQ')).toBe('C')
    expect(noteForKeyCode('KeyP')).toBe('A')
    expect(noteForKeyCode('BracketLeft')).toBe('A#')
    expect(noteForKeyCode('BracketRight')).toBe('B')
    expect(noteForKeyCode('KeyA')).toBeNull()
  })
})
