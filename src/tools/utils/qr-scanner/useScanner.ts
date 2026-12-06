import { useCallback, useEffect, useRef, useState } from 'react'
import { loadImage } from '@/lib/image/load'

type JsQr = typeof import('jsqr').default

let jsQrPromise: Promise<JsQr> | null = null

function loadJsQr(): Promise<JsQr> {
  if (!jsQrPromise) jsQrPromise = import('jsqr').then((module) => module.default)
  return jsQrPromise
}

export default function useScanner() {
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [cameraOn, setCameraOn] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const frameRef = useRef(0)

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(frameRef.current)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraOn(false)
  }, [])

  useEffect(() => () => stopCamera(), [stopCamera])

  const decodeFile = useCallback(async (file: File) => {
    setBusy(true)
    setError('')
    setResult('')
    if (!file.type.startsWith('image/')) {
      setError('Выберите изображение с QR-кодом')
      setBusy(false)
      return
    }
    try {
      const canvas = await loadImage(file, 1600)
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas недоступен')
      const image = context.getImageData(0, 0, canvas.width, canvas.height)
      canvas.width = 0
      canvas.height = 0
      const jsQr = await loadJsQr()
      const code = jsQr(image.data, image.width, image.height, {
        inversionAttempts: 'attemptBoth',
      })
      if (!code?.data) {
        setError('QR-код не найден. Попробуйте фото крупнее и без бликов.')
      } else {
        setResult(code.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось прочитать изображение')
    } finally {
      setBusy(false)
    }
  }, [])

  const startCamera = useCallback(async () => {
    setError('')
    setResult('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Камера недоступна в этом браузере')
      return
    }
    try {
      const jsQr = await loadJsQr()
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      })
      streamRef.current = stream
      setCameraOn(true)
      const video = videoRef.current
      if (video) {
        video.srcObject = stream
        await video.play()
      }

      const scan = () => {
        if (!streamRef.current) return
        const element = videoRef.current
        if (!element || element.readyState < 2) {
          frameRef.current = requestAnimationFrame(scan)
          return
        }
        const canvas = canvasRef.current ?? document.createElement('canvas')
        canvasRef.current = canvas
        canvas.width = element.videoWidth
        canvas.height = element.videoHeight
        const context = canvas.getContext('2d', { willReadFrequently: true })
        if (!context || !canvas.width) {
          frameRef.current = requestAnimationFrame(scan)
          return
        }
        context.drawImage(element, 0, 0, canvas.width, canvas.height)
        const image = context.getImageData(0, 0, canvas.width, canvas.height)
        const code = jsQr(image.data, image.width, image.height, {
          inversionAttempts: 'attemptBoth',
        })
        if (code?.data) {
          setResult(code.data)
          stopCamera()
          return
        }
        frameRef.current = requestAnimationFrame(scan)
      }
      frameRef.current = requestAnimationFrame(scan)
    } catch {
      stopCamera()
      setError('Не удалось включить камеру. Разрешите доступ или загрузите фото.')
    }
  }, [stopCamera])

  return { result, error, busy, cameraOn, videoRef, decodeFile, startCamera, stopCamera }
}
