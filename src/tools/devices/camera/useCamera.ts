import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_CAMERA_RESOLUTION_ID,
  cameraVideoConstraints,
} from '@/lib/devices/camera'
import { downloadCanvas } from '@/lib/download'

function cameraError(cause: unknown): string {
  const name = cause instanceof DOMException ? cause.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Доступ к камере запрещён. Разрешите его в настройках сайта и попробуйте снова.'
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Камера не найдена. Подключите её и повторите.'
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Камера занята другим приложением. Закройте его и повторите.'
  }
  if (name === 'OverconstrainedError') {
    return 'Камера не поддерживает выбранное разрешение. Выберите другое.'
  }
  return cause instanceof Error ? cause.message : 'Не удалось получить доступ к камере.'
}

async function isDenied(): Promise<boolean> {
  try {
    const status = await navigator.permissions.query({ name: 'camera' as PermissionName })
    return status.state === 'denied'
  } catch {
    return false
  }
}

function snapshotName(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `снимок-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}.png`
}

export default function useCamera() {
  const [running, setRunning] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [mirror, setMirror] = useState(true)
  const [resolutionId, setResolutionId] = useState(DEFAULT_CAMERA_RESOLUTION_ID)

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const runningRef = useRef(false)
  const mountedRef = useRef(true)

  const teardown = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    const video = videoRef.current
    if (video) video.srcObject = null
    runningRef.current = false
  }, [])

  const stop = useCallback(() => {
    teardown()
    setRunning(false)
    setStarting(false)
  }, [teardown])

  const start = useCallback(
    async (id: string) => {
      setError('')
      setNotice('')
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Камера доступна только по HTTPS или на localhost.')
        return
      }
      setStarting(true)
      try {
        if (await isDenied()) {
          setStarting(false)
          setError('Доступ к камере запрещён. Разрешите его в настройках сайта и попробуйте снова.')
          return
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: cameraVideoConstraints(id),
          audio: false,
        })
        if (!mountedRef.current) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        streamRef.current = stream
        const video = videoRef.current
        if (video) {
          video.srcObject = stream
          await video.play()
        }
        runningRef.current = true
        setRunning(true)
        setStarting(false)
      } catch (cause) {
        teardown()
        if (!mountedRef.current) return
        setStarting(false)
        setRunning(false)
        setError(cameraError(cause))
      }
    },
    [teardown],
  )

  const changeResolution = useCallback(
    (id: string) => {
      setResolutionId(id)
      if (runningRef.current) {
        teardown()
        setRunning(false)
        void start(id)
      }
    },
    [start, teardown],
  )

  const toggleMirror = useCallback(() => setMirror((value) => !value), [])

  const snapshot = useCallback(() => {
    const video = videoRef.current
    if (!video || !video.videoWidth || !video.videoHeight) {
      setError('Сначала включите камеру.')
      return
    }
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    if (!context) {
      setError('Canvas недоступен в этом браузере.')
      return
    }
    if (mirror) {
      context.translate(canvas.width, 0)
      context.scale(-1, 1)
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    downloadCanvas(canvas, snapshotName())
    setNotice(`Снимок ${canvas.width} × ${canvas.height} сохранён в PNG.`)
  }, [mirror])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      teardown()
    }
  }, [teardown])

  return {
    running,
    starting,
    error,
    notice,
    mirror,
    resolutionId,
    videoRef,
    start,
    stop,
    changeResolution,
    toggleMirror,
    snapshot,
  }
}
