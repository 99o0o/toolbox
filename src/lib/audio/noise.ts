export type NoiseType = 'white' | 'pink' | 'brown'

export const NOISE_TYPES: Array<{ id: NoiseType; title: string; hint: string }> = [
  { id: 'white', title: 'Белый', hint: 'Ровный спектр, шипит как радио между станциями.' },
  { id: 'pink', title: 'Розовый', hint: 'Меньше высоких, мягче — похож на дождь или ветер.' },
  { id: 'brown', title: 'Коричневый', hint: 'Глубокий низкий гул, как прибой или водопад.' },
]

export type NoiseStats = {
  rms: number
  peak: number
  mean: number
}

export function generateNoise(
  type: NoiseType,
  length: number,
  random: () => number = Math.random,
): Float32Array<ArrayBuffer> {
  const out = new Float32Array(Math.max(0, Math.floor(length)))
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  let brown = 0

  for (let i = 0; i < out.length; i += 1) {
    const white = random() * 2 - 1
    let value = white

    if (type === 'pink') {
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      value = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
      b6 = white * 0.115926
    } else if (type === 'brown') {
      brown = (brown + 0.02 * white) / 1.02
      value = brown * 3.5
    }

    out[i] = Math.max(-1, Math.min(1, value))
  }

  return out
}

export function noiseStats(samples: Float32Array): NoiseStats {
  if (samples.length === 0) return { rms: 0, peak: 0, mean: 0 }

  let sum = 0
  let squareSum = 0
  let peak = 0
  for (let i = 0; i < samples.length; i += 1) {
    const value = samples[i]
    sum += value
    squareSum += value * value
    const magnitude = Math.abs(value)
    if (magnitude > peak) peak = magnitude
  }

  return {
    rms: Math.sqrt(squareSum / samples.length),
    peak,
    mean: sum / samples.length,
  }
}
