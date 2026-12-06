export type Channels = Float32Array<ArrayBuffer>[]

export function dbToGain(db: number): number {
  return 10 ** (db / 20)
}

export function gainToDb(gain: number): number {
  return 20 * Math.log10(gain)
}

export function channelLength(channels: Channels): number {
  return channels[0]?.length ?? 0
}

export function durationSec(channels: Channels, sampleRate: number): number {
  return sampleRate > 0 ? channelLength(channels) / sampleRate : 0
}

export function cloneChannels(channels: Channels): Channels {
  return channels.map((channel) => channel.slice())
}

export function trimChannels(channels: Channels, startSample: number, endSample: number): Channels {
  const length = channelLength(channels)
  const start = Math.max(0, Math.min(length, Math.round(startSample)))
  const end = Math.max(start, Math.min(length, Math.round(endSample)))
  return channels.map((channel) => channel.slice(start, end))
}

export function fadeChannels(
  channels: Channels,
  sampleRate: number,
  fadeInSec: number,
  fadeOutSec: number,
): Channels {
  const length = channelLength(channels)
  if (length === 0) return cloneChannels(channels)
  const inLength = Math.min(length, Math.max(0, Math.round(fadeInSec * sampleRate)))
  const outLength = Math.min(length, Math.max(0, Math.round(fadeOutSec * sampleRate)))

  return channels.map((channel) => {
    const out = channel.slice()
    for (let i = 0; i < inLength; i += 1) out[i] *= i / inLength
    for (let i = 0; i < outLength; i += 1) out[length - 1 - i] *= i / outLength
    return out
  })
}

export function applyGain(channels: Channels, db: number): Channels {
  const gain = dbToGain(db)
  return channels.map((channel) => {
    const out = new Float32Array(channel.length)
    for (let i = 0; i < channel.length; i += 1) {
      out[i] = Math.max(-1, Math.min(1, channel[i] * gain))
    }
    return out
  })
}

export function peakLevel(channels: Channels): number {
  let peak = 0
  for (const channel of channels) {
    for (let i = 0; i < channel.length; i += 1) {
      const value = Math.abs(channel[i])
      if (value > peak) peak = value
    }
  }
  return peak
}

export function normalize(
  channels: Channels,
  targetDb = -1,
): { channels: Channels; gainDb: number } {
  const peak = peakLevel(channels)
  if (peak <= 0) return { channels: cloneChannels(channels), gainDb: 0 }
  const gain = dbToGain(targetDb) / peak
  return { channels: applyGain(channels, gainToDb(gain)), gainDb: gainToDb(gain) }
}

export function removeSilence(
  channels: Channels,
  sampleRate: number,
  thresholdDb: number,
  minSilenceMs: number,
): { channels: Channels; removedSec: number } {
  const length = channelLength(channels)
  if (length === 0) return { channels: cloneChannels(channels), removedSec: 0 }

  const threshold = dbToGain(thresholdDb)
  const minSamples = Math.max(1, Math.round((minSilenceMs / 1000) * sampleRate))
  const isSilent = (index: number) =>
    channels.every((channel) => Math.abs(channel[index]) <= threshold)

  const ranges: Array<[number, number]> = []
  let runStart = -1
  for (let i = 0; i <= length; i += 1) {
    const silent = i < length && isSilent(i)
    if (silent && runStart < 0) runStart = i
    if (!silent && runStart >= 0) {
      if (i - runStart >= minSamples) ranges.push([runStart, i])
      runStart = -1
    }
  }

  const removed = ranges.reduce((sum, [start, end]) => sum + (end - start), 0)
  if (removed === 0) return { channels: cloneChannels(channels), removedSec: 0 }

  const out = channels.map(() => new Float32Array(length - removed))
  let write = 0
  let cursor = 0
  for (const [start, end] of ranges) {
    for (let i = cursor; i < start; i += 1) {
      for (let ch = 0; ch < channels.length; ch += 1) out[ch][write] = channels[ch][i]
      write += 1
    }
    cursor = end
  }
  for (let i = cursor; i < length; i += 1) {
    for (let ch = 0; ch < channels.length; ch += 1) out[ch][write] = channels[ch][i]
    write += 1
  }

  return { channels: out, removedSec: removed / sampleRate }
}

export function changeSpeed(channels: Channels, rate: number): Channels {
  const length = channelLength(channels)
  const ratio = Math.max(0.1, Math.min(4, rate))
  if (length === 0) return cloneChannels(channels)
  const outLength = Math.max(1, Math.round(length / ratio))

  return channels.map((channel) => {
    const out = new Float32Array(outLength)
    for (let i = 0; i < outLength; i += 1) {
      const position = i * ratio
      const left = Math.min(length - 1, Math.floor(position))
      const right = Math.min(length - 1, left + 1)
      const fraction = position - left
      out[i] = channel[left] * (1 - fraction) + channel[right] * fraction
    }
    return out
  })
}
