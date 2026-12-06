import { useEffect, useRef, useState } from 'react'
import { buildOctave, clampOctave, type PianoKey } from '@/lib/audio/notes'

export default function usePiano() {
  const [octave, setOctaveState] = useState(4)
  const [volume, setVolumeState] = useState(0.6)
  const [lastNote, setLastNote] = useState('')
  const contextRef = useRef<AudioContext | null>(null)

  const getContext = () => {
    if (!contextRef.current) contextRef.current = new AudioContext()
    return contextRef.current
  }

  const play = (key: PianoKey) => {
    const context = getContext()
    if (context.state === 'suspended') void context.resume()

    const now = context.currentTime
    const attack = 0.025
    const decay = 1.4
    const peak = Math.max(0.0002, volume * 0.35)

    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = key.frequency
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(peak, now + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay)

    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + attack + decay + 0.05)
    oscillator.onended = () => {
      oscillator.disconnect()
      gain.disconnect()
    }

    setLastNote(`${key.label} ${octave}`)
  }

  const setOctave = (value: number) => setOctaveState(clampOctave(value))
  const setVolume = (value: number) => setVolumeState(Math.max(0, Math.min(1, value)))

  useEffect(() => {
    return () => {
      const context = contextRef.current
      contextRef.current = null
      if (context && context.state !== 'closed') void context.close()
    }
  }, [])

  return {
    octave,
    setOctave,
    volume,
    setVolume,
    lastNote,
    keys: buildOctave(octave),
    play,
  }
}
