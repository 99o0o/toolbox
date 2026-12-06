import { useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import {
  AVATAR_SIZES,
  clampOffset,
  clampZoom,
  frameAspect,
  frameCrop,
  outputSize,
  type AvatarMode,
} from '@/lib/image/avatar'
import { canvasToBlob, loadImage } from '@/lib/image/load'

const SOURCE_MAX = 4000
const PREVIEW = 420

function previewSize(mode: AvatarMode): { width: number; height: number } {
  return mode === 'wide'
    ? { width: PREVIEW, height: Math.round((PREVIEW * 500) / 1500) }
    : { width: PREVIEW, height: PREVIEW }
}

export default function useAvatarCrop() {
  const [mode, setMode] = useState<AvatarMode>('circle')
  const [squareSize, setSquareSize] = useState<number>(AVATAR_SIZES[0])
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [image, setImage] = useState<HTMLCanvasElement | null>(null)
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const imageRef = useRef<HTMLCanvasElement | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const canvas = await loadImage(file, SOURCE_MAX)
      if (imageRef.current) {
        imageRef.current.width = 0
        imageRef.current.height = 0
      }
      imageRef.current = canvas
      setImage(canvas)
      setFileName(file.name)
      setZoom(1)
      setOffset({ x: 0, y: 0 })
    } catch {
      setError('Не удалось открыть файл. Нужна картинка PNG, JPG или WEBP.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const size = previewSize(mode)
    canvas.width = size.width
    canvas.height = size.height
    const context = canvas.getContext('2d')
    if (!context) return
    context.clearRect(0, 0, canvas.width, canvas.height)
    if (!image) return

    if (mode === 'circle') {
      context.beginPath()
      context.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2, 0, Math.PI * 2)
      context.clip()
    }
    const crop = frameCrop(
      image.width,
      image.height,
      frameAspect(mode),
      zoom,
      offset.x,
      offset.y,
    )
    context.drawImage(
      image,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      0,
      0,
      canvas.width,
      canvas.height,
    )
  }, [image, mode, zoom, offset])

  const nudge = (dx: number, dy: number) => {
    setOffset((prev) => ({
      x: clampOffset(prev.x - dx * 2),
      y: clampOffset(prev.y - dy * 2),
    }))
  }

  const resetView = () => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
  }

  const exportImage = async () => {
    if (!image || exporting) return
    setExporting(true)
    setError('')
    const size = outputSize(mode, squareSize)
    const canvas = document.createElement('canvas')
    try {
      canvas.width = size.width
      canvas.height = size.height
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas недоступен')
      if (mode === 'circle') {
        context.beginPath()
        context.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2, 0, Math.PI * 2)
        context.clip()
      }
      const crop = frameCrop(
        image.width,
        image.height,
        frameAspect(mode),
        zoom,
        offset.x,
        offset.y,
      )
      context.drawImage(
        image,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        0,
        0,
        canvas.width,
        canvas.height,
      )
      const blob = await canvasToBlob(canvas, 'image/png', 1)
      const name =
        mode === 'wide' ? 'header-1500x500.png' : `avatar-${size.width}.png`
      downloadBlob(blob, name)
    } catch {
      setError('Не удалось сохранить картинку.')
    } finally {
      canvas.width = 0
      canvas.height = 0
      setExporting(false)
    }
  }

  return {
    mode,
    squareSize,
    zoom,
    offset,
    image,
    fileName,
    loading,
    exporting,
    error,
    canvasRef,
    setMode,
    setSquareSize,
    setZoom: (value: number) => setZoom(clampZoom(value)),
    nudge,
    resetView,
    handleFile,
    exportImage,
  }
}
