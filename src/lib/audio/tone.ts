import { formatNumber } from '@/lib/format'

export const MIN_FREQUENCY = 20
export const MAX_FREQUENCY = 20000
export const DEFAULT_FREQUENCY = 440
export const SILENCE_DB = -100
export const METER_FLOOR_DB = -60

export function clampFrequency(hz: number): number {
  if (!Number.isFinite(hz)) return DEFAULT_FREQUENCY
  return Math.min(MAX_FREQUENCY, Math.max(MIN_FREQUENCY, hz))
}

/** Подпись частоты: до 1000 Гц — «440 Гц», дальше — «15,5 кГц». */
export function formatFrequency(hz: number): string {
  if (!Number.isFinite(hz)) return '—'
  if (hz >= 1000) return `${formatNumber(hz / 1000, 2)} кГц`
  return `${formatNumber(hz, 1)} Гц`
}

export function clampGain(value: number): number {
  if (!Number.isFinite(value)) return 0.5
  return Math.min(1, Math.max(0, value))
}

export function percentToGain(percent: number): number {
  if (!Number.isFinite(percent)) return 0
  return clampGain(percent / 100)
}

export function clampPan(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(-1, value))
}

export function rms(samples: Float32Array): number {
  if (samples.length === 0) return 0
  let sum = 0
  for (let i = 0; i < samples.length; i += 1) {
    sum += samples[i] * samples[i]
  }
  return Math.sqrt(sum / samples.length)
}

export function peak(samples: Float32Array): number {
  let max = 0
  for (let i = 0; i < samples.length; i += 1) {
    const value = Math.abs(samples[i])
    if (value > max) max = value
  }
  return max
}

/** Амплитуда 0…1 в дБ. Тишина и очень тихий сигнал упираются в floor. */
export function toDb(level: number, floor = SILENCE_DB): number {
  if (!(level > 0) || !Number.isFinite(level)) return floor
  return Math.max(floor, 20 * Math.log10(level))
}

export function formatDb(level: number, floor = SILENCE_DB): string {
  return `${formatNumber(toDb(level, floor), 1)} дБ`
}

/** ДБ в проценты шкалы: floor → 0%, 0 дБ → 100%. */
export function dbToPercent(db: number, floor = METER_FLOOR_DB): number {
  if (!Number.isFinite(db)) return 0
  const percent = ((db - floor) / -floor) * 100
  return Math.min(100, Math.max(0, percent))
}
