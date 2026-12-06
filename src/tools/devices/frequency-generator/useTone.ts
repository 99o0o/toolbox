import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_FREQUENCY,
  MAX_FREQUENCY,
  MIN_FREQUENCY,
  clampFrequency,
  percentToGain,
} from '@/lib/audio/tone'

export const FREQUENCY_PRESETS = [100, 440, 1000, 8000, 15000]
const MASTER_GAIN = 0.3

export default function useTone() {
  const [frequency, setFrequency] = useState(DEFAULT_FREQUENCY)
  const [volume, setVolume] = useState(20)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')

  const frequencyRef = useRef(frequency)
  const volumeRef = useRef(volume)
  const contextRef = useRef<AudioContext | null>(null)
  const oscillatorRef = useRef<OscillatorNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)

  const teardown = useCallback(() => {
    const oscillator = oscillatorRef.current
    oscillatorRef.current = null
    if (oscillator) {
      try {
        oscillator.stop()
      } catch {
        // осциллятор уже остановлен
      }
      oscillator.disconnect()
    }
    const context = contextRef.current
    contextRef.current = null
    gainRef.current = null
    if (context) {
      try {
        context.close().catch(() => {})
      } catch {
        // контекст уже закрыт
      }
    }
  }, [])

  const stop = useCallback(() => {
    teardown()
    setRunning(false)
  }, [teardown])

  const start = useCallback(async () => {
    setError('')
    if (typeof AudioContext === 'undefined') {
      setError('Браузер не поддерживает Web Audio.')
      return
    }
    stop()
    try {
      const context = new AudioContext()
      await context.resume()

      const oscillator = context.createOscillator()
      oscillator.type = 'sine'
      oscillator.frequency.value = clampFrequency(frequencyRef.current)

      const gain = context.createGain()
      gain.gain.value = percentToGain(volumeRef.current) * MASTER_GAIN
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start()

      contextRef.current = context
      oscillatorRef.current = oscillator
      gainRef.current = gain
      setRunning(true)
    } catch {
      teardown()
      setError('Не удалось включить звук. Проверьте настройки звука в системе.')
    }
  }, [stop, teardown])

  const changeFrequency = useCallback((value: number) => {
    const next = clampFrequency(value)
    setFrequency(next)
    frequencyRef.current = next
    const context = contextRef.current
    const oscillator = oscillatorRef.current
    if (context && oscillator) {
      oscillator.frequency.setTargetAtTime(next, context.currentTime, 0.01)
    }
  }, [])

  const changeVolume = useCallback((value: number) => {
    const next = Math.min(100, Math.max(0, value))
    setVolume(next)
    volumeRef.current = next
    const context = contextRef.current
    const gain = gainRef.current
    if (context && gain) {
      gain.gain.setTargetAtTime(percentToGain(next) * MASTER_GAIN, context.currentTime, 0.02)
    }
  }, [])

  useEffect(() => () => teardown(), [teardown])

  return {
    frequency,
    volume,
    running,
    error,
    presets: FREQUENCY_PRESETS,
    minFrequency: MIN_FREQUENCY,
    maxFrequency: MAX_FREQUENCY,
    start,
    stop,
    changeFrequency,
    changeVolume,
  }
}
