import { describe, expect, it } from 'vitest'
import { WAV_HEADER_SIZE, encodeWav, wavByteLength } from './wav'

const text = (view: DataView, offset: number, length: number) =>
  Array.from({ length }, (_, i) => String.fromCharCode(view.getUint8(offset + i))).join('')

describe('encodeWav', () => {
  it('пишет корректный заголовок RIFF/WAVE', () => {
    const buffer = encodeWav([new Float32Array([0, 0.5])], 8000)
    const view = new DataView(buffer)
    expect(text(view, 0, 4)).toBe('RIFF')
    expect(text(view, 8, 4)).toBe('WAVE')
    expect(text(view, 12, 4)).toBe('fmt ')
    expect(text(view, 36, 4)).toBe('data')
    expect(view.getUint16(20, true)).toBe(1)
    expect(view.getUint16(22, true)).toBe(1)
    expect(view.getUint32(24, true)).toBe(8000)
    expect(view.getUint16(34, true)).toBe(16)
    expect(view.getUint32(40, true)).toBe(4)
    expect(view.getUint32(4, true)).toBe(40)
    expect(buffer.byteLength).toBe(WAV_HEADER_SIZE + 4)
  })

  it('раскладывает стерео по каналам и округляет сэмплы', () => {
    const buffer = encodeWav(
      [new Float32Array([1, -1]), new Float32Array([0.5, -0.5])],
      44100,
    )
    const view = new DataView(buffer)
    expect(view.getUint16(22, true)).toBe(2)
    expect(view.getUint32(28, true)).toBe(44100 * 4)
    expect(view.getUint16(32, true)).toBe(4)
    expect(view.getInt16(44, true)).toBe(32767)
    expect(view.getInt16(46, true)).toBe(16384)
    expect(view.getInt16(48, true)).toBe(-32768)
    expect(view.getInt16(50, true)).toBe(-16384)
  })

  it('ограничивает сэмплы диапазоном −1…1', () => {
    const buffer = encodeWav([new Float32Array([2, -2])], 8000)
    const view = new DataView(buffer)
    expect(view.getInt16(44, true)).toBe(32767)
    expect(view.getInt16(46, true)).toBe(-32768)
  })

  it('считает итоговый размер', () => {
    expect(wavByteLength([new Float32Array(100)])).toBe(WAV_HEADER_SIZE + 200)
    expect(wavByteLength([new Float32Array(100), new Float32Array(100)])).toBe(
      WAV_HEADER_SIZE + 400,
    )
  })
})
