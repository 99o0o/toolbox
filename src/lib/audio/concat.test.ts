import { describe, expect, it } from 'vitest'
import { formatClock } from '@/lib/format'
import {
  concatAudio,
  matchChannels,
  mixToMono,
  resampleChannels,
  totalDuration,
} from './concat'

const mono = (values: number[]) => [new Float32Array(values)]

describe('concatAudio', () => {
  it('склеивает сегменты в заданном порядке', () => {
    const result = concatAudio([
      { channels: mono([1, 2]), sampleRate: 8000 },
      { channels: mono([3, 4, 5]), sampleRate: 8000 },
    ])
    expect(result).not.toBeNull()
    expect(Array.from(result!.channels[0])).toEqual([1, 2, 3, 4, 5])
    expect(result!.duration).toBeCloseTo(5 / 8000)
    expect(result!.converted).toBe(false)
  })

  it('сохраняет порядок при обратном списке', () => {
    const result = concatAudio([
      { channels: mono([3]), sampleRate: 8000 },
      { channels: mono([1]), sampleRate: 8000 },
    ])
    expect(Array.from(result!.channels[0])).toEqual([3, 1])
  })

  it('возвращает null для пустого списка и пустых сегментов', () => {
    expect(concatAudio([])).toBeNull()
    expect(concatAudio([{ channels: [new Float32Array(0)], sampleRate: 8000 }])).toBeNull()
    expect(concatAudio([{ channels: [], sampleRate: 8000 }])).toBeNull()
  })

  it('приводит частоту к первому файлу линейной интерполяцией', () => {
    const result = concatAudio([
      { channels: mono([0, 1, 0]), sampleRate: 8000 },
      { channels: mono([1, -1]), sampleRate: 4000 },
    ])
    expect(result!.sampleRate).toBe(8000)
    expect(result!.converted).toBe(true)
    expect(result!.channels[0].length).toBe(7)
    expect(result!.channels[0][3]).toBeCloseTo(1)
    expect(result!.channels[0][4]).toBeCloseTo(0)
    expect(result!.channels[0][5]).toBeCloseTo(-1)
  })

  it('приводит стерео к моно первого файла', () => {
    const result = concatAudio([
      { channels: mono([0.5]), sampleRate: 8000 },
      {
        channels: [new Float32Array([1]), new Float32Array([0])],
        sampleRate: 8000,
      },
    ])
    expect(result!.channels.length).toBe(1)
    expect(Array.from(result!.channels[0])).toEqual([0.5, 0.5])
    expect(result!.converted).toBe(true)
  })

  it('приводит моно к стерео первого файла', () => {
    const result = concatAudio([
      {
        channels: [new Float32Array([0.25]), new Float32Array([-0.25])],
        sampleRate: 8000,
      },
      { channels: mono([1]), sampleRate: 8000 },
    ])
    expect(result!.channels.length).toBe(2)
    expect(Array.from(result!.channels[0])).toEqual([0.25, 1])
    expect(Array.from(result!.channels[1])).toEqual([-0.25, 1])
  })
})

describe('resampleChannels', () => {
  it('удваивает длину при повышении частоты вдвое', () => {
    const out = resampleChannels(mono([0, 1]), 8000, 16000)
    expect(out[0].length).toBe(4)
    expect(Array.from(out[0])).toEqual([0, 0.5, 1, 1])
  })

  it('не меняет буфер при одинаковой частоте', () => {
    const out = resampleChannels(mono([0.1, 0.2]), 44100, 44100)
    expect(out[0].length).toBe(2)
    expect(out[0][0]).toBeCloseTo(0.1)
    expect(out[0][1]).toBeCloseTo(0.2)
  })
})

describe('matchChannels', () => {
  it('усредняет стерео в моно', () => {
    const out = mixToMono([new Float32Array([1, 0]), new Float32Array([0, 0.5])])
    expect(Array.from(out)).toEqual([0.5, 0.25])
  })

  it('дублирует моно в стерео', () => {
    const out = matchChannels(mono([0.4, 0.8]), 2)
    expect(out.length).toBe(2)
    expect(out[1][0]).toBeCloseTo(0.4)
    expect(out[1][1]).toBeCloseTo(0.8)
  })
})

describe('totalDuration', () => {
  it('суммирует длительности с разными частотами', () => {
    const duration = totalDuration([
      { channels: mono(new Array(8000).fill(0)), sampleRate: 8000 },
      { channels: mono(new Array(22050).fill(0)), sampleRate: 44100 },
    ])
    expect(duration).toBeCloseTo(1.5)
  })

  it('пропускает битые сегменты', () => {
    expect(totalDuration([{ channels: mono([1]), sampleRate: 0 }])).toBe(0)
  })
})

describe('formatClock', () => {
  it('форматирует время для списка и таймера', () => {
    expect(formatClock(0)).toBe('0:00')
    expect(formatClock(59)).toBe('0:59')
    expect(formatClock(61)).toBe('1:01')
    expect(formatClock(3661)).toBe('1:01:01')
  })
})
