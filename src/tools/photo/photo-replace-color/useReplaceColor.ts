import { useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import { canvasToBlob, downscaleCanvas, loadImage, type ImageFormat } from '@/lib/image/load'
import {
  hexToRgb,
  replaceColor,
  rgbToHex,
  type RGB,
} from '@/lib/image/replace'

const FULL_MAX = 6000
const PREVIEW_MAX = 1400

function extensionFor(format: ImageFormat): string {
  return format === 'image/png' ? 'png' : 'jpg'
}

export default function useReplaceColor() {
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [fullSize, setFullSize] = useState({ width: 0, height: 0 })
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [target, setTarget] = useState<RGB | null>(null)
  const [tolerance, setTolerance] = useState(30)
  const [replacement, setReplacement] = useState('#ff5a36')
  const [matched, setMatched] = useState(0)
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
    setTarget(null)
    setMatched(0)

    try {
      const full = await loadImage(next, FULL_MAX)
      if (tokenRef.current !== token) {
        full.width = 0
        return
      }
      fullRef.current = full
      sourceRef.current = downscaleCanvas(full, PREVIEW_MAX)
      setFullSize({ width: full.width, height: full.height })
      setPreviewSize({
        width: sourceRef.current.width,
        height: sourceRef.current.height,
      })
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

      const rgb = hexToRgb(replacement)
      if (!target || !rgb) {
        setMatched(0)
        return
      }

      const image = context.getImageData(0, 0, canvas.width, canvas.height)
      setMatched(replaceColor(image.data, { target, replacement: rgb, tolerance }))
      context.putImageData(image, 0, 0)
    })

    return () => cancelAnimationFrame(frame)
  }, [loaded, target, tolerance, replacement])

  const pick = (ratioX: number, ratioY: number) => {
    const full = fullRef.current
    if (!full) return
    const context = full.getContext('2d')
    if (!context) return
    const x = Math.min(full.width - 1, Math.max(0, Math.floor(ratioX * full.width)))
    const y = Math.min(full.height - 1, Math.max(0, Math.floor(ratioY * full.height)))
    const pixel = context.getImageData(x, y, 1, 1).data
    setTarget({ r: pixel[0], g: pixel[1], b: pixel[2] })
  }

  const reset = () => {
    setTarget(null)
    setTolerance(30)
    setMatched(0)
  }

  const exportImage = async () => {
    const full = fullRef.current
    const rgb = hexToRgb(replacement)
    if (!full || !target || !rgb) return
    const canvas = document.createElement('canvas')
    canvas.width = full.width
    canvas.height = full.height
    try {
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas недоступен')
      context.drawImage(full, 0, 0)
      const image = context.getImageData(0, 0, canvas.width, canvas.height)
      replaceColor(image.data, { target, replacement: rgb, tolerance })
      context.putImageData(image, 0, 0)
      const blob = await canvasToBlob(canvas, format, quality)
      downloadBlob(blob, `photo-replace-color.${extensionFor(format)}`)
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
    previewSize,
    loading,
    error,
    loaded,
    target,
    tolerance,
    replacement,
    matched,
    format,
    quality,
    canvasRef,
    setTolerance,
    setReplacement,
    setFormat,
    setQuality,
    pick,
    reset,
    handleFile,
    exportImage,
    targetHex: target ? rgbToHex(target) : null,
  }
}
