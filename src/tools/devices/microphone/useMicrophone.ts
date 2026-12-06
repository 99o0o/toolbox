import { useCallback, useEffect, useRef, useState } from 'react'
import { peak, rms } from '@/lib/audio/tone'

function micError(cause: unknown): string {
  const name = cause instanceof DOMException ? cause.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Доступ к микрофону запрещён. Разрешите его в настройках сайта и попробуйте снова.'
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Микрофон не найден. Подключите его и повторите.'
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Микрофон занят другим приложением. Закройте его и повторите.'
  }
  if (name === 'OverconstrainedError') {
    return 'Микрофон не поддерживает нужные параметры.'
  }
  return cause instanceof Error ? cause.message : 'Не удалось получить доступ к микрофону.'
}

async function isDenied(): Promise<boolean> {
  try {
    const status = await navigator.permissions.query({ name: 'microphone' as PermissionName })
    return status.state === 'denied'
  } catch {
    return false
  }
}

export default function useMicrophone() {
  const [running, setRunning] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [levelRms, setLevelRms] = useState(0)
  const [levelPeak, setLevelPeak] = useState(0)

  const contextRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const frameRef = useRef(0)
  const mountedRef = useRef(true)

  const teardown = useCallback(() => {
    cancelAnimationFrame(frameRef.current)
    frameRef.current = 0
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    const context = contextRef.current
    contextRef.current = null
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
    setStarting(false)
    setLevelRms(0)
    setLevelPeak(0)
  }, [teardown])

  const start = useCallback(async () => {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Микрофон доступен только по HTTPS или на localhost.')
      return
    }
    setStarting(true)
    try {
      if (await isDenied()) {
        setStarting(false)
        setError('Доступ к микрофону запрещён. Разрешите его в настройках сайта и попробуйте снова.')
        return
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      const context = new AudioContext()
      await context.resume()
      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser()
      analyser.fftSize = 2048
      analyser.smoothingTimeConstant = 0.2
      source.connect(analyser)

      streamRef.current = stream
      contextRef.current = context
      setRunning(true)
      setStarting(false)

      const data = new Float32Array(analyser.fftSize)
      let lastPaint = 0
      const tick = () => {
        if (!contextRef.current) return
        analyser.getFloatTimeDomainData(data)
        const now = performance.now()
        if (now - lastPaint >= 60) {
          lastPaint = now
          setLevelRms(rms(data))
          setLevelPeak(peak(data))
        }
        frameRef.current = requestAnimationFrame(tick)
      }
      frameRef.current = requestAnimationFrame(tick)
    } catch (cause) {
      teardown()
      if (!mountedRef.current) return
      setStarting(false)
      setRunning(false)
      setError(micError(cause))
    }
  }, [teardown])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      teardown()
    }
  }, [teardown])

  return { running, starting, error, levelRms, levelPeak, start, stop }
}
