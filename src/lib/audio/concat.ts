import { channelLength, cloneChannels, type Channels } from './edit'

export type AudioSegment = {
  channels: Channels
  sampleRate: number
}

export type ConcatResult = {
  channels: Channels
  sampleRate: number
  duration: number
  converted: boolean
}

export function resampleChannels(
  channels: Channels,
  fromRate: number,
  toRate: number,
): Channels {
  const length = channelLength(channels)
  if (length === 0 || fromRate <= 0 || toRate <= 0 || fromRate === toRate) {
    return cloneChannels(channels)
  }

  const outLength = Math.max(1, Math.round((length * toRate) / fromRate))
  const step = fromRate / toRate
  return channels.map((channel) => {
    const out = new Float32Array(outLength)
    for (let i = 0; i < outLength; i += 1) {
      const position = i * step
      const left = Math.min(length - 1, Math.floor(position))
      const right = Math.min(length - 1, left + 1)
      const fraction = position - left
      out[i] = channel[left] * (1 - fraction) + channel[right] * fraction
    }
    return out
  })
}

export function mixToMono(channels: Channels): Float32Array<ArrayBuffer> {
  const length = channelLength(channels)
  const out = new Float32Array(length)
  if (channels.length === 0) return out
  for (let i = 0; i < length; i += 1) {
    let sum = 0
    for (const channel of channels) sum += channel[i]
    out[i] = sum / channels.length
  }
  return out
}

export function matchChannels(channels: Channels, targetCount: number): Channels {
  if (channels.length === 0) return []
  const count = Math.max(1, Math.round(targetCount))
  if (channels.length === count) return cloneChannels(channels)
  if (count === 1) return [mixToMono(channels)]
  if (channels.length === 1) {
    return Array.from({ length: count }, () => channels[0].slice())
  }
  return Array.from({ length: count }, (_, index) =>
    (channels[index] ?? channels[channels.length - 1]).slice(),
  )
}

export function totalDuration(segments: AudioSegment[]): number {
  return segments.reduce((sum, segment) => {
    if (segment.sampleRate <= 0) return sum
    return sum + channelLength(segment.channels) / segment.sampleRate
  }, 0)
}

export function concatAudio(segments: AudioSegment[]): ConcatResult | null {
  const usable = segments.filter(
    (segment) =>
      segment.sampleRate > 0 &&
      segment.channels.length > 0 &&
      channelLength(segment.channels) > 0,
  )
  if (usable.length === 0) return null

  const sampleRate = usable[0].sampleRate
  const channelCount = usable[0].channels.length
  const converted = usable.some(
    (segment) => segment.sampleRate !== sampleRate || segment.channels.length !== channelCount,
  )

  const prepared = usable.map((segment) =>
    matchChannels(
      resampleChannels(segment.channels, segment.sampleRate, sampleRate),
      channelCount,
    ),
  )

  const length = prepared.reduce((sum, channels) => sum + channelLength(channels), 0)
  const channels = Array.from({ length: channelCount }, () => new Float32Array(length))
  let offset = 0
  for (const part of prepared) {
    const partLength = channelLength(part)
    for (let channel = 0; channel < channelCount; channel += 1) {
      channels[channel].set(part[channel], offset)
    }
    offset += partLength
  }

  return { channels, sampleRate, duration: length / sampleRate, converted }
}
