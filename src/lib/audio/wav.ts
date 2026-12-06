import type { Channels } from './edit'
import { channelLength } from './edit'

export const WAV_HEADER_SIZE = 44

function writeText(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i))
}

function toInt16(sample: number): number {
  const clamped = Math.max(-1, Math.min(1, sample))
  return Math.round(clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff)
}

export function wavByteLength(channels: Channels): number {
  return WAV_HEADER_SIZE + channelLength(channels) * channels.length * 2
}

export function encodeWav(channels: Channels, sampleRate: number): ArrayBuffer {
  const channelCount = channels.length
  const length = channelLength(channels)
  const dataBytes = length * channelCount * 2
  const buffer = new ArrayBuffer(WAV_HEADER_SIZE + dataBytes)
  const view = new DataView(buffer)

  writeText(view, 0, 'RIFF')
  view.setUint32(4, 36 + dataBytes, true)
  writeText(view, 8, 'WAVE')
  writeText(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, channelCount, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * channelCount * 2, true)
  view.setUint16(32, channelCount * 2, true)
  view.setUint16(34, 16, true)
  writeText(view, 36, 'data')
  view.setUint32(40, dataBytes, true)

  let offset = WAV_HEADER_SIZE
  for (let i = 0; i < length; i += 1) {
    for (let ch = 0; ch < channelCount; ch += 1) {
      view.setInt16(offset, toInt16(channels[ch][i]), true)
      offset += 2
    }
  }
  return buffer
}
