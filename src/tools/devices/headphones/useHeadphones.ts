import { useCallback, useEffect, useRef, useState } from 'react'
import { clampPan, percentToGain } from '@/lib/audio/tone'

export type HeadphonesMode = 'left' | 'right' | 'both' | 'sweep'

export const HEADPHONES_MODES: Array<{ id: HeadphonesMode; label: string; pan: number }> = [
  { id: 'left', label: 'Левый канал', pan: -1 },
  { id: 'right', label: 'Правый канал', pan: 1 },
  { id: 'both', label: 'Оба канала', pan: 0 },
  { id: 'sweep', label: 'Свип слева направо', pan: -1 },
]

const TONE_HZ = 440
const SWEEP_SECONDS = 4
const MASTER_GAIN = 0.3

function panForMode(mode: HeadphonesMode): number {
  return HEADPHONES_MODES.find((item) => item.id === mode)?.pan ?? 0
}

export default function useHeadphones() {
  const [mode, setMode] = useState<HeadphonesMode>('left')
  const [volume, setVolume] = useState(30)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')

  const modeRef = useRef(mode)
  const volumeRef = useRef(volume)
  const contextRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const pannerRef = useRef<StereoPannerNode | null>(null)
  const sweepRef = useRef(0)

  const stopSweep = useCallback(() => {
    if (sweepRef.current) {
      clearInterval(sweepRef.current)
      sweepRef.current = 0
    }
  }, [])

  const teardown = useCallback(() => {
    stopSweep()
    const context = contextRef.current
    if (context) {
      try {
        context.close().catch(() => {})
      } catch {
        // контекст уже закрыт
      }
    }
    contextRef.current = null
    gainRef.current = null
    pannerRef.current = null
  }, [stopSweep])

  const applyPan = useCallback((value: number) => {
    const context = contextRef.current
    const panner = pannerRef.current
    if (!context || !panner) return
    const now = context.currentTime
    panner.pan.cancelScheduledValues(now)
    panner.pan.setValueAtTime(clampPan(value), now)
  }, [])

  const startSweep = useCallback(() => {
    stopSweep()
    const context = contextRef.current
    const panner = pannerRef.current
    if (!context || !panner) return
    const sweep = () => {
      const now = context.currentTime
      panner.pan.cancelScheduledValues(now)
      panner.pan.setValueAtTime(-1, now)
      panner.pan.linearRampToValueAtTime(1, now + SWEEP_SECONDS)
    }
    sweep()
    sweepRef.current = window.setInterval(sweep, SWEEP_SECONDS * 1000)
  }, [stopSweep])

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
      oscillator.frequency.value = TONE_HZ

      const gain = context.createGain()
      gain.gain.value = percentToGain(volumeRef.current) * MASTER_GAIN

      const panner = context.createStereoPanner()
      oscillator.connect(gain)
      gain.connect(panner)
      panner.connect(context.destination)
      oscillator.start()

      contextRef.current = context
      gainRef.current = gain
      pannerRef.current = panner

      if (modeRef.current === 'sweep') startSweep()
      else applyPan(panForMode(modeRef.current))
      setRunning(true)
    } catch {
      teardown()
      setError('Не удалось включить звук. Проверьте наушники и разрешение на воспроизведение.')
    }
  }, [applyPan, startSweep, stop, teardown])

  const chooseMode = useCallback(
    (next: HeadphonesMode) => {
      setMode(next)
      modeRef.current = next
      if (!contextRef.current) return
      if (next === 'sweep') startSweep()
      else {
        stopSweep()
        applyPan(panForMode(next))
      }
    },
    [applyPan, startSweep, stopSweep],
  )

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

  return { mode, volume, running, error, start, stop, chooseMode, changeVolume }
}
