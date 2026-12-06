import { useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import { canvasToBlob, downscaleCanvas, loadImage, type ImageFormat } from '@/lib/image/load'
import { drawWatermark, type WatermarkSettings } from './drawWatermark'

const FULL_MAX = 6000
const PREVIEW_MAX = 1400
const MARK_MAX = 1600

const DEFAULTS: WatermarkSettings = {
  mode: 'text',
  text: 'Мой сайт',
  textSize: 5,
  imageScale: 20,
  opacity: 75,
  margin: 4,
  position: 'bottom-right',
}

function extensionFor(format: ImageFormat): string {
  return format === 'image/png' ? 'png' : 'jpg'
}

export default function useWatermark() {
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [fullSize, setFullSize] = useState({ width: 0, height: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [settings, setSettings] = useState<WatermarkSettings>(DEFAULTS)
  const [markName, setMarkName] = useState('')
  const [markVersion, setMarkVersion] = useState(0)
  const [format, setFormat] = useState<ImageFormat>('image/jpeg')
  const [quality, setQuality] = useState(0.9)

  const fullRef = useRef<HTMLCanvasElement | null>(null)
  const sourceRef = useRef<HTMLCanvasElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const markRef = useRef<HTMLCanvasElement | null>(null)
  const tokenRef = useRef(0)

  const handleFile = async (next: File | undefined) => {
    if (!next) return
    const token = tokenRef.current + 1
    tokenRef.current = token
    setLoading(true)
    setError('')
    setLoaded(false)

    try {
      const full = await loadImage(next, FULL_MAX)
      if (tokenRef.current !== token) {
        full.width = 0
        return
      }
      fullRef.current = full
      sourceRef.current = downscaleCanvas(full, PREVIEW_MAX)
      setFullSize({ width: full.width, height: full.height })
      setFileName(next.name)
      setFileSize(next.size)
      setLoaded(true)
    } catch {
      if (tokenRef.current === token) {
        setError('Не удалось открыть файл. Нужна картинка PNG, JPG или WEBP.')
      }
    } finally {
      if (tokenRef.current === token) setLoading(false)
    }
  }

  const handleMarkFile = async (next: File | undefined) => {
    if (!next) return
    try {
      const mark = await loadImage(next, MARK_MAX)
      markRef.current = mark
      setMarkName(next.name)
      setMarkVersion((value) => value + 1)
      setSettings((prev) => ({ ...prev, mode: 'image' }))
    } catch {
      setError('Не удалось открыть картинку знака.')
    }
  }

  const clearMark = () => {
    markRef.current = null
    setMarkName('')
    setMarkVersion((value) => value + 1)
    setSettings((prev) => ({ ...prev, mode: 'text' }))
  }

  useEffect(() => {
    const source = sourceRef.current
    const canvas = canvasRef.current
    if (!loaded || !source || !canvas) return

    const frame = requestAnimationFrame(() => {
      canvas.width = source.width
      canvas.height = source.height
      const context = canvas.getContext('2d')
      if (!context) return
      context.drawImage(source, 0, 0)
      drawWatermark(context, canvas.width, canvas.height, settings, markRef.current)
    })

    return () => cancelAnimationFrame(frame)
  }, [loaded, settings, markVersion])

  const updateSettings = (patch: Partial<WatermarkSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }

  const reset = () => setSettings(DEFAULTS)

  const exportImage = async () => {
    const full = fullRef.current
    if (!full) return
    const canvas = document.createElement('canvas')
    canvas.width = full.width
    canvas.height = full.height
    try {
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas недоступен')
      context.drawImage(full, 0, 0)
      drawWatermark(context, canvas.width, canvas.height, settings, markRef.current)
      const blob = await canvasToBlob(canvas, format, quality)
      downloadBlob(blob, `photo-watermark.${extensionFor(format)}`)
    } catch {
      setError('Не удалось сохранить файл.')
    } finally {
      canvas.width = 0
    }
  }

  return {
    fileName,
    fileSize,
    fullSize,
    loading,
    error,
    loaded,
    settings,
    markName,
    format,
    quality,
    canvasRef,
    setFormat,
    setQuality,
    updateSettings,
    reset,
    handleFile,
    handleMarkFile,
    clearMark,
    exportImage,
  }
}
