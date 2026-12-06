export const NOTE_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const

export type NoteName = (typeof NOTE_NAMES)[number]

export const NOTE_LABELS: Record<NoteName, string> = {
  C: 'До',
  'C#': 'До#',
  D: 'Ре',
  'D#': 'Ре#',
  E: 'Ми',
  F: 'Фа',
  'F#': 'Фа#',
  G: 'Соль',
  'G#': 'Соль#',
  A: 'Ля',
  'A#': 'Ля#',
  B: 'Си',
}

export const MIN_OCTAVE = 2
export const MAX_OCTAVE = 6

export type PianoKey = {
  name: NoteName
  label: string
  midi: number
  frequency: number
  black: boolean
}

export function noteFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function midiFromNote(name: string, octave: number): number {
  const index = NOTE_NAMES.indexOf(name as NoteName)
  if (index < 0) return Number.NaN
  return (octave + 1) * 12 + index
}

export function isBlackKey(name: string): boolean {
  return name.includes('#')
}

export function clampOctave(value: number): number {
  if (!Number.isFinite(value)) return 4
  return Math.max(MIN_OCTAVE, Math.min(MAX_OCTAVE, Math.round(value)))
}

export function buildOctave(octave: number): PianoKey[] {
  const safe = clampOctave(octave)
  return NOTE_NAMES.map((name) => {
    const midi = midiFromNote(name, safe)
    return {
      name,
      label: NOTE_LABELS[name],
      midi,
      frequency: noteFrequency(midi),
      black: isBlackKey(name),
    }
  })
}
