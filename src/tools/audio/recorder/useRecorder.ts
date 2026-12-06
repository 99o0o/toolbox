import { useEffect, useRef, useState } from 'react'
import { MAX_DURATION_SEC } from '@/lib/audio/decode'
import { encodeWav } from '@/lib/audio/wav'
import { downloadBlob } from '@/lib/download'
import { formatClock, formatFileSize } from '@/lib/format'

export type RecorderStatus = 'idle' | 'recording' | 'paused' | 'processing' | 'ready'

const MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
]

function pickMime(): string {
  if (typeof MediaRecorder === 'undefined') return ''
  if (typeof MediaRecorder.isTypeSupported !== 'function') return ''
  return MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? ''
}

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
    return 'Микрофон не поддерживает нужные параметры записи.'
  }
  return cause instanceof Error ? cause.message : 'Не удалось получить доступ к микрофону.'
}

export default function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [url, setUrl] = useState('')
  const [size, setSize] = useState(0)

  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef(0)
  const startedAtRef = useRef(0)
  const accumulatedRef = useRef(0)
  const urlRef = useRef('')
  const blobRef = useRef<Blob | null>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const mountedRef = useRef(true)

  const getContext = () => {
    if (!contextRef.current) contextRef.current = new AudioContext()
    return contextRef.current
  }

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = 0
    }
  }

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }

  const finish = async (mime: string) => {
    const chunks = chunksRef.current
    chunksRef.current = []
    stopStream()

    if (!mountedRef.current) return
    const blob = new Blob(chunks, { type: mime || 'audio/webm' })
    if (blob.size === 0) {
      setError('Запись пустая.')
      setStatus('idle')
      return
    }

    setStatus('processing')
    try {
      const context = getContext()
      const buffer = await context.decodeAudioData(await blob.arrayBuffer())
      if (!mountedRef.current) return

      const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) =>
        buffer.getChannelData(index).slice(),
      )
      const wavBlob = new Blob([encodeWav(channels, buffer.sampleRate)], { type: 'audio/wav' })
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      const nextUrl = URL.createObjectURL(wavBlob)
      urlRef.current = nextUrl
      blobRef.current = wavBlob

      setUrl(nextUrl)
      setSize(wavBlob.size)
      setStatus('ready')
      setNotice(`Готово: ${formatClock(buffer.duration)}, WAV ${formatFileSize(wavBlob.size)}.`)
    } catch {
      if (!mountedRef.current) return
      setError('Не удалось перекодировать запись в WAV. Попробуйте записать короче.')
      setStatus('idle')
    }
  }

  const startTimer = () => {
    stopTimer()
    timerRef.current = window.setInterval(() => {
      const value = accumulatedRef.current + (performance.now() - startedAtRef.current)
      setElapsedMs(value)
      if (value >= MAX_DURATION_SEC * 1000) {
        setNotice(`Достигнут лимит ${MAX_DURATION_SEC / 60} минут — запись остановлена.`)
        stop()
      }
    }, 200)
  }

  const start = async () => {
    setError('')
    setNotice('')

    if (typeof MediaRecorder === 'undefined') {
      setError('Браузер не поддерживает запись с микрофона.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Микрофон доступен только по HTTPS или на localhost.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      streamRef.current = stream
      const mime = pickMime()
      const recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream)

      chunksRef.current = []
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data)
      }
      recorder.onstop = () => {
        void finish(recorder.mimeType || mime)
      }
      recorder.start(250)
      recorderRef.current = recorder

      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current)
        urlRef.current = ''
      }
      blobRef.current = null
      setUrl('')
      setSize(0)
      accumulatedRef.current = 0
      startedAtRef.current = performance.now()
      setElapsedMs(0)
      setStatus('recording')
      startTimer()
    } catch (cause) {
      setError(micError(cause))
      setStatus('idle')
      stopStream()
    }
  }

  const pause = () => {
    const recorder = recorderRef.current
    if (!recorder || recorder.state !== 'recording') return
    accumulatedRef.current += performance.now() - startedAtRef.current
    recorder.pause()
    stopTimer()
    setElapsedMs(accumulatedRef.current)
    setStatus('paused')
  }

  const resume = () => {
    const recorder = recorderRef.current
    if (!recorder || recorder.state !== 'paused') return
    recorder.resume()
    startedAtRef.current = performance.now()
    startTimer()
    setStatus('recording')
  }

  const stop = () => {
    const recorder = recorderRef.current
    if (!recorder) return
    if (recorder.state === 'recording') {
      accumulatedRef.current += performance.now() - startedAtRef.current
    }
    stopTimer()
    setElapsedMs(accumulatedRef.current)
    recorderRef.current = null
    try {
      recorder.stop()
    } catch {
      // запись уже остановлена
    }
  }

  const reset = () => {
    const recorder = recorderRef.current
    if (recorder) {
      recorder.onstop = null
      recorderRef.current = null
      try {
        recorder.stop()
      } catch {
        // запись уже остановлена
      }
    }
    stopTimer()
    stopStream()
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = ''
    }
    blobRef.current = null
    chunksRef.current = []
    accumulatedRef.current = 0
    setElapsedMs(0)
    setUrl('')
    setSize(0)
    setStatus('idle')
    setError('')
    setNotice('')
  }

  const download = (name: string) => {
    const blob = blobRef.current
    if (!blob) {
      setError('Сначала запишите звук.')
      return
    }
    const safe = name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'запись'
    const fileName = safe.toLowerCase().endsWith('.wav') ? safe : `${safe}.wav`
    downloadBlob(blob, fileName)
    setNotice(`Скачан WAV: ${formatFileSize(blob.size)}.`)
  }

  useEffect(() => {
    return () => {
      mountedRef.current = false
      if (timerRef.current) clearInterval(timerRef.current)
      const recorder = recorderRef.current
      if (recorder) {
        recorder.onstop = null
        try {
          recorder.stop()
        } catch {
          // запись уже остановлена
        }
        recorderRef.current = null
      }
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      urlRef.current = ''
      blobRef.current = null
      const context = contextRef.current
      contextRef.current = null
      if (context && context.state !== 'closed') void context.close()
    }
  }, [])

  return {
    status,
    elapsedMs,
    error,
    notice,
    url,
    size,
    start,
    pause,
    resume,
    stop,
    reset,
    download,
  }
}
