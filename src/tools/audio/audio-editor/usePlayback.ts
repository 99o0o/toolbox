import { useCallback, useEffect, useRef, useState } from 'react'
import { channelLength, type Channels } from '@/lib/audio/edit'

export default function usePlayback() {
  const [playing, setPlaying] = useState(false)
  const [playhead, setPlayheadState] = useState(0)

  const contextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const playbackRef = useRef<{ startedAt: number; offset: number } | null>(null)
  const rafRef = useRef(0)
  const playheadRef = useRef(0)

  const setPlayhead = useCallback((value: number) => {
    playheadRef.current = value
    setPlayheadState(value)
  }, [])

  const getContext = useCallback(() => {
    if (!contextRef.current) contextRef.current = new AudioContext()
    return contextRef.current
  }, [])

  const stop = useCallback(() => {
    const source = sourceRef.current
    if (source) {
      source.onended = null
      try {
        source.stop()
      } catch {
        // источник уже остановлен
      }
      source.disconnect()
    }
    sourceRef.current = null
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    playbackRef.current = null
    setPlaying(false)
  }, [])

  const play = useCallback(
    async (channels: Channels, sampleRate: number) => {
      const length = channelLength(channels)
      if (length === 0) return

      const context = getContext()
      if (context.state === 'suspended') await context.resume()
      stop()

      const buffer = context.createBuffer(channels.length, length, sampleRate)
      channels.forEach((channel, index) => buffer.copyToChannel(channel, index))
      const offset = playheadRef.current >= buffer.duration - 0.05 ? 0 : playheadRef.current

      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      source.start(0, Math.max(0, offset))
      sourceRef.current = source
      playbackRef.current = { startedAt: context.currentTime, offset }
      setPlayhead(offset)
      setPlaying(true)

      source.onended = () => {
        if (sourceRef.current !== source) return
        stop()
        setPlayhead(buffer.duration)
      }

      const tick = () => {
        if (!playbackRef.current) return
        const time =
          playbackRef.current.offset + (context.currentTime - playbackRef.current.startedAt)
        setPlayhead(Math.min(time, buffer.duration))
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    },
    [getContext, setPlayhead, stop],
  )

  const toggle = (channels: Channels, sampleRate: number) => {
    if (playing) stop()
    else void play(channels, sampleRate)
  }

  const seek = (time: number, duration: number) => {
    if (duration <= 0) return
    if (playing) stop()
    setPlayhead(Math.max(0, Math.min(duration, time)))
  }

  const reset = () => {
    stop()
    setPlayhead(0)
  }

  useEffect(() => {
    return () => {
      const source = sourceRef.current
      if (source) {
        source.onended = null
        try {
          source.stop()
        } catch {
          // источник уже остановлен
        }
        source.disconnect()
      }
      sourceRef.current = null
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
      playbackRef.current = null
      const context = contextRef.current
      contextRef.current = null
      if (context && context.state !== 'closed') void context.close()
    }
  }, [])

  return { playing, playhead, getContext, stop, play, toggle, seek, reset }
}
