import { useEffect, useRef, useState } from 'react'
import { buildOctave, clampOctave, type NoteName, type PianoKey } from '@/lib/audio/notes'

export type PianoMode = 'short' | 'hold' | 'latch'

export const PIANO_MODES: Array<{ id: PianoMode; title: string; hint: string }> = [
  { id: 'short', title: 'Коротко', hint: 'Нота звучит и затухает сама — как щипок.' },
  {
    id: 'hold',
    title: 'Держать',
    hint: 'Звучит, пока держишь клавишу. Отпустил — замолкает.',
  },
  {
    id: 'latch',
    title: 'Педаль',
    hint: 'Нажал — играет бесконечно. Нажми ещё раз или «Стоп всё».',
  },
]

type Voice = {
  oscillator: OscillatorNode
  gain: GainNode
}

const ATTACK = 0.025
const DECAY = 1.4
const MASTER_LEVEL = 0.3

export default function usePiano() {
  const [octave, setOctaveState] = useState(4)
  const [volume, setVolumeState] = useState(0.6)
  const [mode, setModeState] = useState<PianoMode>('short')
  const [activeNotes, setActiveNotes] = useState<NoteName[]>([])

  const contextRef = useRef<AudioContext | null>(null)
  const masterRef = useRef<GainNode | null>(null)
  const voicesRef = useRef(new Map<NoteName, Voice>())

  const getContext = () => {
    if (!contextRef.current) {
      const context = new AudioContext()
      const master = context.createGain()
      master.gain.value = volume * MASTER_LEVEL
      master.connect(context.destination)
      contextRef.current = context
      masterRef.current = master
    }
    return contextRef.current
  }

  const syncActive = () => {
    setActiveNotes(Array.from(voicesRef.current.keys()))
  }

  const removeVoice = (note: NoteName, voice: Voice) => {
    if (voicesRef.current.get(note) === voice) {
      voicesRef.current.delete(note)
      syncActive()
    }
  }

  const stopVoice = (note: NoteName, voice: Voice, fade = 0.08) => {
    const context = contextRef.current
    if (context) {
      const now = context.currentTime
      voice.gain.gain.cancelScheduledValues(now)
      voice.gain.gain.setValueAtTime(Math.max(0.0001, voice.gain.gain.value), now)
      voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + fade)
      try {
        voice.oscillator.stop(now + fade + 0.02)
      } catch {
        // источник уже остановлен
      }
    } else {
      try {
        voice.oscillator.stop()
      } catch {
        // источник уже остановлен
      }
    }
    voicesRef.current.delete(note)
    syncActive()
  }

  const startVoice = (key: PianoKey, sustained: boolean) => {
    const context = getContext()
    if (context.state === 'suspended') void context.resume()

    const now = context.currentTime
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = key.frequency

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(1, now + ATTACK)
    if (sustained) {
      gain.gain.setValueAtTime(1, now + ATTACK)
    } else {
      gain.gain.exponentialRampToValueAtTime(0.0001, now + ATTACK + DECAY)
    }

    oscillator.connect(gain)
    if (masterRef.current) gain.connect(masterRef.current)

    const voice: Voice = { oscillator, gain }
    oscillator.onended = () => {
      oscillator.disconnect()
      gain.disconnect()
      removeVoice(key.name, voice)
    }

    oscillator.start(now)
    if (!sustained) oscillator.stop(now + ATTACK + DECAY + 0.05)

    voicesRef.current.set(key.name, voice)
    syncActive()
  }

  const press = (key: PianoKey) => {
    const existing = voicesRef.current.get(key.name)

    if (mode === 'latch' && existing) {
      stopVoice(key.name, existing)
      return
    }
    if (mode === 'hold' && existing) return
    if (existing) stopVoice(key.name, existing, 0.03)

    startVoice(key, mode !== 'short')
  }

  const release = (key: PianoKey) => {
    if (mode !== 'hold') return
    const voice = voicesRef.current.get(key.name)
    if (voice) stopVoice(key.name, voice)
  }

  const stopAll = () => {
    for (const [note, voice] of Array.from(voicesRef.current.entries())) {
      stopVoice(note, voice, 0.05)
    }
    voicesRef.current.clear()
    setActiveNotes([])
  }

  const setMode = (next: PianoMode) => {
    if (next === mode) return
    stopAll()
    setModeState(next)
  }

  const setOctave = (value: number) => {
    const next = clampOctave(value)
    if (next !== octave) stopAll()
    setOctaveState(next)
  }

  const setVolume = (value: number) => {
    const next = Math.max(0, Math.min(1, value))
    setVolumeState(next)
    const master = masterRef.current
    if (master) {
      master.gain.setTargetAtTime(next * MASTER_LEVEL, master.context.currentTime, 0.02)
    }
  }

  useEffect(() => {
    const voices = voicesRef.current
    return () => {
      for (const voice of voices.values()) {
        try {
          voice.oscillator.stop()
        } catch {
          // источник уже остановлен
        }
        voice.oscillator.disconnect()
        voice.gain.disconnect()
      }
      voices.clear()
      const context = contextRef.current
      contextRef.current = null
      masterRef.current = null
      if (context && context.state !== 'closed') void context.close()
    }
  }, [])

  return {
    octave,
    setOctave,
    volume,
    setVolume,
    mode,
    setMode,
    activeNotes,
    stopAll,
    keys: buildOctave(octave),
    press,
    release,
  }
}
