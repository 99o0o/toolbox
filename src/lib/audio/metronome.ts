export const MIN_BPM = 30
export const MAX_BPM = 240
export const DEFAULT_ACCENT_EVERY = 4

export type ScheduledBeat = {
  index: number
  time: number
  accent: boolean
}

export function clampBpm(bpm: number): number {
  if (!Number.isFinite(bpm)) return 120
  return Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(bpm)))
}

export function beatIntervalSec(bpm: number): number {
  return 60 / clampBpm(bpm)
}

export function collectBeats(
  startTime: number,
  bpm: number,
  untilTime: number,
  firstIndex = 0,
  accentEvery = DEFAULT_ACCENT_EVERY,
): ScheduledBeat[] {
  const interval = beatIntervalSec(bpm)
  const beats: ScheduledBeat[] = []
  let index = firstIndex

  while (true) {
    const time = startTime + (index - firstIndex) * interval
    if (time > untilTime + 1e-9) break
    beats.push({
      index,
      time,
      accent: accentEvery > 0 && index % accentEvery === 0,
    })
    index += 1
  }

  return beats
}
