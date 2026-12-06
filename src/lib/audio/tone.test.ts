import { describe, expect, it } from 'vitest'
import {
  MAX_FREQUENCY,
  METER_FLOOR_DB,
  MIN_FREQUENCY,
  clampFrequency,
  clampGain,
  clampPan,
  dbToPercent,
  formatDb,
  formatFrequency,
  peak,
  percentToGain,
  rms,
  toDb,
} from './tone'

function sine(length: number, frequency: number, sampleRate: number, amplitude = 1) {
  const samples = new Float32Array(length)
  for (let i = 0; i < length; i += 1) {
    samples[i] = amplitude * Math.sin((2 * Math.PI * frequency * i) / sampleRate)
  }
  return samples
}

describe('clampFrequency', () => {
  it('держит диапазон 20–20000 Гц', () => {
    expect(clampFrequency(10)).toBe(MIN_FREQUENCY)
    expect(clampFrequency(25000)).toBe(MAX_FREQUENCY)
    expect(clampFrequency(440)).toBe(440)
  })

  it('на пустом и нечисловом вводе отдаёт 440 Гц', () => {
    expect(clampFrequency(Number.NaN)).toBe(440)
    expect(clampFrequency(Number.POSITIVE_INFINITY)).toBe(440)
  })
})

describe('formatFrequency', () => {
  it('подписывает герцы до 1000', () => {
    expect(formatFrequency(20)).toBe('20 Гц')
    expect(formatFrequency(440)).toBe('440 Гц')
    expect(formatFrequency(999)).toBe('999 Гц')
  })

  it('переводит в килогерцы от 1000', () => {
    expect(formatFrequency(1000)).toBe('1 кГц')
    expect(formatFrequency(15000)).toBe('15 кГц')
    expect(formatFrequency(15500)).toBe('15,5 кГц')
    expect(formatFrequency(20000)).toBe('20 кГц')
  })

  it('на нечисловом значении ставит прочерк', () => {
    expect(formatFrequency(Number.NaN)).toBe('—')
  })
})

describe('громкость и панорама', () => {
  it('percentToGain держит 0…1', () => {
    expect(percentToGain(0)).toBe(0)
    expect(percentToGain(50)).toBe(0.5)
    expect(percentToGain(150)).toBe(1)
    expect(percentToGain(Number.NaN)).toBe(0)
  })

  it('clampGain не выпускает за границы', () => {
    expect(clampGain(-1)).toBe(0)
    expect(clampGain(2)).toBe(1)
    expect(clampGain(Number.NaN)).toBe(0.5)
  })

  it('clampPan держит −1…1', () => {
    expect(clampPan(-2)).toBe(-1)
    expect(clampPan(2)).toBe(1)
    expect(clampPan(-0.4)).toBe(-0.4)
    expect(clampPan(Number.NaN)).toBe(0)
  })
})

describe('уровень сигнала', () => {
  it('RMS синуса равен амплитуде / √2', () => {
    const samples = sine(48000, 440, 48000, 0.5)
    expect(rms(samples)).toBeCloseTo(0.5 / Math.SQRT2, 4)
  })

  it('RMS и пик тишины равны нулю', () => {
    const silence = new Float32Array(2048)
    expect(rms(silence)).toBe(0)
    expect(peak(silence)).toBe(0)
    expect(rms(new Float32Array())).toBe(0)
  })

  it('пик берёт максимальную амплитуду', () => {
    expect(peak(new Float32Array([0, -0.8, 0.3, 0.5]))).toBeCloseTo(0.8, 6)
  })
})

describe('децибелы', () => {
  it('полная амплитуда — 0 дБ, половина — около −6 дБ', () => {
    expect(toDb(1)).toBe(0)
    expect(toDb(0.5)).toBeCloseTo(-6.0206, 3)
  })

  it('тишина и уровень ниже порога упираются в floor', () => {
    expect(toDb(0)).toBe(-100)
    expect(toDb(0.000001, -60)).toBe(-60)
    expect(formatDb(1)).toBe('0 дБ')
    expect(formatDb(0.5)).toMatch(/дБ$/)
  })

  it('dbToPercent переводит шкалу −60…0 дБ в 0…100%', () => {
    expect(dbToPercent(METER_FLOOR_DB)).toBe(0)
    expect(dbToPercent(-30)).toBeCloseTo(50, 6)
    expect(dbToPercent(0)).toBe(100)
    expect(dbToPercent(-120)).toBe(0)
    expect(dbToPercent(Number.NaN)).toBe(0)
  })
})
