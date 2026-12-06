export function bmi(weightKg: number, heightCm: number): number {
  if (!(weightKg > 0) || !(heightCm > 0)) return Number.NaN
  const heightM = heightCm / 100
  return weightKg / (heightM * heightM)
}

export function bmiCategory(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '—'
  if (value < 18.5) return 'недостаточный вес'
  if (value < 25) return 'норма'
  if (value < 30) return 'избыточный вес'
  return 'ожирение'
}

export type WeightRange = { min: number; max: number }

export function healthyRange(heightCm: number): WeightRange {
  if (!(heightCm > 0)) return { min: Number.NaN, max: Number.NaN }
  const heightM = heightCm / 100
  const square = heightM * heightM
  return { min: 18.5 * square, max: 24.9 * square }
}
