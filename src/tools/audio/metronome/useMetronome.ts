import { useEffect, useRef, useState } from 'react'
import { clampBpm, DEFAULT_ACCENT_EVERY } from '@/lib/audio/metronome'

export default function useMetronome() {
  const [bpm, setBpmState] = useState(100)
  const [accent, setAccent] = useState(true)
  const [running, setRunning] = useState(false)
  const [beat, setBeat] = useState(-1)
  const [count, setCount] = useState(0)

  const contextRef = useRef<AudioContext | null>(null)
  const masterRef = useRef<GainNode | null>(null)
  const schedulerRef = useRef(0)
  const timeoutsRef = useRef<Set<number>>(new Set())
  const nextTimeRef = useRef(0)
  const indexRef = useRef(0)
  const bpmRef = useRef(bpm)
  const accentRef = useRef(accent)

  useEffect(() => {
    bpmRef.current = bpm
  }, [bpm])

  useEffect(() => {
    accentRef.current = accent
  }, [accent])

  const getContext = () => {
    if (!contextRef.current) {
      const context = new AudioContext()
      const master = context.createGain()
      master.gain.value = 1
      master.connect(context.destination)
      contextRef.current = context
      masterRef.current = master
    }
    return contextRef.current
  }

  const click = (context: AudioContext, time: number, isAccent: boolean) => {
    const master = masterRef.current
    if (!master) return

    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = isAccent ? 1200 : 800
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(isAccent ? 0.7 : 0.4, time + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06)

    oscillator.connect(gain)
    gain.connect(master)
    oscillator.start(time)
    oscillator.stop(time + 0.08)
    oscillator.onended = () => {
      oscillator.disconnect()
      gain.disconnect()
    }
  }

  const schedule = () => {
    const context = contextRef.current
    if (!context || !masterRef.current) return
    const horizon = context.currentTime + 0.15

    while (nextTimeRef.current < horizon) {
      const time = nextTimeRef.current
      const index = indexRef.current
      click(
        context,
        time,
        accentRef.current && index % DEFAULT_ACCENT_EVERY === 0,
      )

      const delay = Math.max(0, (time - context.currentTime) * 1000)
      const id = window.setTimeout(() => {
        setBeat(index % DEFAULT_ACCENT_EVERY)
        setCount(index + 1)
        timeoutsRef.current.delete(id)
      }, delay)
      timeoutsRef.current.add(id)

      indexRef.current = index + 1
      nextTimeRef.current = time + 60 / bpmRef.current
    }
  }

  const start = async () => {
    const context = getContext()
    if (context.state === 'suspended') await context.resume()
    if (masterRef.current) masterRef.current.gain.value = 1

    indexRef.current = 0
    nextTimeRef.current = context.currentTime + 0.1
    setBeat(-1)
    setCount(0)
    setRunning(true)

    if (schedulerRef.current) clearInterval(schedulerRef.current)
    schedulerRef.current = window.setInterval(schedule, 25)
    schedule()
  }

  const stop = () => {
    if (schedulerRef.current) {
      clearInterval(schedulerRef.current)
      schedulerRef.current = 0
    }
    for (const id of timeoutsRef.current) clearTimeout(id)
    timeoutsRef.current.clear()
    if (masterRef.current) masterRef.current.gain.value = 0
    setRunning(false)
    setBeat(-1)
  }

  const toggle = () => {
    if (running) stop()
    else void start()
  }

  const setBpm = (value: number) => {
    if (Number.isFinite(value)) setBpmState(clampBpm(value))
  }

  useEffect(() => {
    const timeouts = timeoutsRef.current
    return () => {
      if (schedulerRef.current) clearInterval(schedulerRef.current)
      for (const id of timeouts) clearTimeout(id)
      timeouts.clear()
      const context = contextRef.current
      contextRef.current = null
      masterRef.current = null
      if (context && context.state !== 'closed') void context.close()
    }
  }, [])

  return {
    bpm,
    setBpm,
    accent,
    setAccent,
    running,
    beat,
    count,
    toggle,
  }
}
