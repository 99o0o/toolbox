import { useEffect, useRef, useState } from 'react'
import { generateNoise, type NoiseType } from '@/lib/audio/noise'

export default function useNoise() {
  const [type, setTypeState] = useState<NoiseType>('white')
  const [volume, setVolumeState] = useState(0.35)
  const [playing, setPlaying] = useState(false)

  const contextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)

  const getContext = () => {
    if (!contextRef.current) contextRef.current = new AudioContext()
    return contextRef.current
  }

  const stopSource = () => {
    const source = sourceRef.current
    if (source) {
      try {
        source.stop()
      } catch {
        // источник уже остановлен
      }
      source.disconnect()
    }
    sourceRef.current = null
    gainRef.current?.disconnect()
    gainRef.current = null
    setPlaying(false)
  }

  const startSource = (nextType: NoiseType) => {
    const context = getContext()
    if (context.state === 'suspended') void context.resume()
    stopSource()

    const length = Math.round(context.sampleRate * 2)
    const buffer = context.createBuffer(1, length, context.sampleRate)
    buffer.copyToChannel(generateNoise(nextType, length), 0)

    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const gain = context.createGain()
    gain.gain.value = volume * 0.4
    source.connect(gain)
    gain.connect(context.destination)
    source.start()

    sourceRef.current = source
    gainRef.current = gain
    setPlaying(true)
  }

  const setType = (next: NoiseType) => {
    setTypeState(next)
    if (playing) startSource(next)
  }

  const setVolume = (value: number) => {
    const next = Math.max(0, Math.min(1, value))
    setVolumeState(next)
    if (gainRef.current) gainRef.current.gain.value = next * 0.4
  }

  const toggle = () => {
    if (playing) stopSource()
    else startSource(type)
  }

  const reset = () => {
    stopSource()
    setTypeState('white')
    setVolumeState(0.35)
  }

  useEffect(() => {
    return () => {
      const source = sourceRef.current
      if (source) {
        try {
          source.stop()
        } catch {
          // источник уже остановлен
        }
        source.disconnect()
      }
      sourceRef.current = null
      gainRef.current?.disconnect()
      gainRef.current = null
      const context = contextRef.current
      contextRef.current = null
      if (context && context.state !== 'closed') void context.close()
    }
  }, [])

  return { type, setType, volume, setVolume, playing, toggle, reset }
}
