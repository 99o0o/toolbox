import { useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import {
  cellCount,
  cellRects,
  collageCanvasSize,
  getGrid,
  placeInCell,
  type CollageGridId,
  type FitMode,
} from '@/lib/image/collage'
import { canvasToBlob, loadImage, type ImageFormat } from '@/lib/image/load'

const SOURCE_MAX = 1800
const PREVIEW_CELL = 180
const EXPORT_CELL = 900
const MAX_PHOTOS = 9

export type CollagePhoto = {
  id: string
  name: string
  canvas: HTMLCanvasElement
  thumb: string
}

function makeThumb(canvas: HTMLCanvasElement): string {
  const scale = 120 / Math.max(canvas.width, canvas.height)
  const thumb = document.createElement('canvas')
  thumb.width = Math.max(1, Math.round(canvas.width * scale))
  thumb.height = Math.max(1, Math.round(canvas.height * scale))
  const context = thumb.getContext('2d')
  if (context) context.drawImage(canvas, 0, 0, thumb.width, thumb.height)
  return thumb.toDataURL('image/jpeg', 0.7)
}

function extensionFor(format: ImageFormat): string {
  return format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'
}

export default function useCollage() {
  const [gridId, setGridId] = useState<CollageGridId>('2x2')
  const [gap, setGap] = useState(12)
  const [background, setBackground] = useState('#ffffff')
  const [mode, setMode] = useState<FitMode>('fill')
  const [photos, setPhotos] = useState<CollagePhoto[]>([])
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const [format, setFormat] = useState<ImageFormat>('image/png')
  const [quality, setQuality] = useState(0.9)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const photosRef = useRef<CollagePhoto[]>([])
  const grid = getGrid(gridId)
  const capacity = cellCount(grid)

  photosRef.current = photos

  useEffect(
    () => () => {
      photosRef.current.forEach((photo) => {
        photo.canvas.width = 0
        photo.canvas.height = 0
      })
    },
    [],
  )

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return
    const list = Array.from(files).filter((file) => file.type.startsWith('image/'))
    if (!list.length) {
      setError('Нужны файлы PNG, JPG или WEBP.')
      return
    }

    setLoading(true)
    setError('')
    const added: CollagePhoto[] = []
    const room = Math.max(0, MAX_PHOTOS - photos.length)
    for (const file of list.slice(0, room)) {
      try {
        const canvas = await loadImage(file, SOURCE_MAX)
        added.push({
          id: `photo-${Date.now()}-${added.length}`,
          name: file.name,
          canvas,
          thumb: makeThumb(canvas),
        })
      } catch {
        setError(`Не удалось открыть «${file.name}».`)
      }
    }
    if (added.length) setPhotos((prev) => [...prev, ...added].slice(0, MAX_PHOTOS))
    if (list.length > room) setError(`В коллаж помещается не больше ${MAX_PHOTOS} фото.`)
    setLoading(false)
  }

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const photo = prev.find((item) => item.id === id)
      if (photo) {
        photo.canvas.width = 0
        photo.canvas.height = 0
      }
      return prev.filter((item) => item.id !== id)
    })
  }

  const movePhoto = (id: string, direction: -1 | 1) => {
    setPhotos((prev) => {
      const index = prev.findIndex((item) => item.id === id)
      const target = index + direction
      if (index < 0 || target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const clearPhotos = () => {
    photos.forEach((photo) => {
      photo.canvas.width = 0
      photo.canvas.height = 0
    })
    setPhotos([])
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const previewGap = gap * (PREVIEW_CELL / EXPORT_CELL)
    const size = collageCanvasSize(grid, PREVIEW_CELL, previewGap)
    canvas.width = Math.round(size.width)
    canvas.height = Math.round(size.height)
    const context = canvas.getContext('2d')
    if (!context) return

    context.fillStyle = background
    context.fillRect(0, 0, canvas.width, canvas.height)
    const rects = cellRects(grid, canvas.width, canvas.height, previewGap)
    photos.slice(0, capacity).forEach((photo, index) => {
      const placement = placeInCell(photo.canvas.width, photo.canvas.height, rects[index], mode)
      context.drawImage(
        photo.canvas,
        placement.sx,
        placement.sy,
        placement.sw,
        placement.sh,
        placement.dx,
        placement.dy,
        placement.dw,
        placement.dh,
      )
    })
  }, [grid, gap, background, mode, photos, capacity])

  const exportImage = async () => {
    if (!photos.length || exporting) return
    setExporting(true)
    setError('')
    const canvas = document.createElement('canvas')
    try {
      const size = collageCanvasSize(grid, EXPORT_CELL, gap)
      canvas.width = Math.round(size.width)
      canvas.height = Math.round(size.height)
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas недоступен')
      context.fillStyle = background
      context.fillRect(0, 0, canvas.width, canvas.height)
      const rects = cellRects(grid, canvas.width, canvas.height, gap)
      photos.slice(0, capacity).forEach((photo, index) => {
        const placement = placeInCell(photo.canvas.width, photo.canvas.height, rects[index], mode)
        context.drawImage(
          photo.canvas,
          placement.sx,
          placement.sy,
          placement.sw,
          placement.sh,
          placement.dx,
          placement.dy,
          placement.dw,
          placement.dh,
        )
      })
      const blob = await canvasToBlob(canvas, format, quality)
      downloadBlob(blob, `collage.${extensionFor(format)}`)
    } catch {
      setError('Не удалось сохранить коллаж.')
    } finally {
      canvas.width = 0
      canvas.height = 0
      setExporting(false)
    }
  }

  return {
    gridId,
    gap,
    background,
    mode,
    photos,
    loading,
    exporting,
    error,
    format,
    quality,
    capacity,
    canvasRef,
    setGridId,
    setGap,
    setBackground,
    setMode,
    setFormat,
    setQuality,
    handleFiles,
    removePhoto,
    movePhoto,
    clearPhotos,
    exportImage,
  }
}
