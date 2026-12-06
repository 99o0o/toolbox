import { useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import {
  NEUTRAL_ADJUST,
  adjustImageData,
  isNeutral,
  type AdjustValues,
} from '@/lib/image/adjust'
import { canvasToBlob, downscaleCanvas, loadImage, type ImageFormat } from '@/lib/image/load'

const FULL_MAX = 6000
const PREVIEW_MAX = 1400

function extensionFor(format: ImageFormat): string {
  return format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'
}

export default function usePhotoAdjust() {
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [fullSize, setFullSize] = useState({ width: 0, height: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [values, setValues] = useState<AdjustValues>(NEUTRAL_ADJUST)
  const [showOriginal, setShowOriginal] = useState(false)
  const [format, setFormat] = useState<ImageFormat>('image/jpeg')
  const [quality, setQuality] = useState(0.9)

  const fullRef = useRef<HTMLCanvasElement | null>(null)
  const sourceRef = useRef<HTMLCanvasElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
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
      setValues(NEUTRAL_ADJUST)
      setShowOriginal(false)
      setLoaded(true)
    } catch {
      if (tokenRef.current === token) {
        setError('Не удалось открыть файл. Нужна картинка PNG, JPG или WEBP.')
      }
    } finally {
      if (tokenRef.current === token) setLoading(false)
    }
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
      if (showOriginal || isNeutral(values)) return
      const image = context.getImageData(0, 0, canvas.width, canvas.height)
      adjustImageData(image.data, values)
      context.putImageData(image, 0, 0)
    })

    return () => cancelAnimationFrame(frame)
  }, [loaded, values, showOriginal])

  const updateValue = (key: keyof AdjustValues, value: number) => {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const reset = () => {
    setValues(NEUTRAL_ADJUST)
    setShowOriginal(false)
  }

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
      if (!isNeutral(values)) {
        const image = context.getImageData(0, 0, canvas.width, canvas.height)
        adjustImageData(image.data, values)
        context.putImageData(image, 0, 0)
      }
      const blob = await canvasToBlob(canvas, format, quality)
      downloadBlob(blob, `photo-adjust.${extensionFor(format)}`)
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
    values,
    showOriginal,
    format,
    quality,
    canvasRef,
    setFormat,
    setQuality,
    setShowOriginal,
    updateValue,
    reset,
    handleFile,
    exportImage,
  }
}
