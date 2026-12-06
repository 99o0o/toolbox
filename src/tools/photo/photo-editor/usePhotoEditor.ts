import { useCallback, useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import { canvasToBlob, downscaleCanvas, loadImage, type ImageFormat } from '@/lib/image/load'
import { parseJpegExif, stripJpegExif, type ExifData } from '@/lib/image/exif'
import {
  DEFAULT_TRANSFORM,
  cropToCanvas,
  drawTransformed,
  fitCrop,
  outputSize,
  transformedSize,
  type Crop,
  type Transform,
} from '@/lib/image/transform'

const FULL_MAX = 6000
const PREVIEW_MAX = 1200

export default function usePhotoEditor() {
  const [fileName, setFileName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [sourceVersion, setSourceVersion] = useState(0)
  const [fullSize, setFullSize] = useState({ width: 0, height: 0 })
  const [transform, setTransform] = useState<Transform>(DEFAULT_TRANSFORM)
  const [crop, setCrop] = useState<Crop>(fitCrop(null))
  const [aspect, setAspect] = useState<number | null>(null)
  const [circle, setCircle] = useState(false)
  const [format, setFormat] = useState<ImageFormat>('image/jpeg')
  const [quality, setQuality] = useState(0.85)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [keepRatio, setKeepRatio] = useState(true)
  const [estimatedSize, setEstimatedSize] = useState<number | null>(null)
  const [estimating, setEstimating] = useState(false)
  const [exif, setExif] = useState<ExifData | null>(null)

  const fullRef = useRef<HTMLCanvasElement | null>(null)
  const previewSourceRef = useRef<HTMLCanvasElement | null>(null)
  const previewRef = useRef<HTMLCanvasElement | null>(null)
  const loadToken = useRef(0)

  const transformed = transformedSize(fullSize.width, fullSize.height, transform)
  const imageAspect = transformed.height > 0 ? transformed.width / transformed.height : 1
  const cropPixels = outputSize(crop, transformed)
  const outputW = size?.width ?? cropPixels.width
  const outputH = size?.height ?? cropPixels.height

  const handleFile = async (nextFile: File | undefined) => {
    if (!nextFile) return
    const token = loadToken.current + 1
    loadToken.current = token
    setLoading(true)
    setError('')
    setLoaded(false)
    setExif(null)
    fullRef.current = null
    previewSourceRef.current = null

    try {
      const full = await loadImage(nextFile, FULL_MAX)
      if (loadToken.current !== token) {
        full.width = 0
        return
      }

      fullRef.current = full
      previewSourceRef.current = downscaleCanvas(full, PREVIEW_MAX)
      setFullSize({ width: full.width, height: full.height })
      setFileName(nextFile.name)
      setFile(nextFile)
      setTransform(DEFAULT_TRANSFORM)
      setAspect(null)
      setCircle(false)
      setCrop(fitCrop(null))
      setSize(null)
      setKeepRatio(true)
      setFormat('image/jpeg')
      setQuality(0.85)
      setEstimatedSize(null)
      setLoaded(true)
      setSourceVersion((value) => value + 1)

      try {
        const buffer = await nextFile.arrayBuffer()
        if (loadToken.current === token) setExif(parseJpegExif(buffer))
      } catch {
        if (loadToken.current === token) setExif(null)
      }
    } catch {
      if (loadToken.current === token) {
        setError('Не удалось открыть файл. Нужна картинка PNG, JPG или WEBP.')
      }
    } finally {
      if (loadToken.current === token) setLoading(false)
    }
  }

  useEffect(() => {
    const source = previewSourceRef.current
    const canvas = previewRef.current
    if (!source || !canvas || !loaded) return

    const transformedCanvas = drawTransformed(source, source.width, source.height, transform)
    canvas.width = transformedCanvas.width
    canvas.height = transformedCanvas.height
    const context = canvas.getContext('2d')
    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(transformedCanvas, 0, 0)
    }
    transformedCanvas.width = 0
  }, [loaded, sourceVersion, transform])

  const buildExportCanvas = useCallback(() => {
    const full = fullRef.current
    if (!full) return null
    const transformedCanvas = drawTransformed(full, full.width, full.height, transform)
    const canvas = cropToCanvas(transformedCanvas, crop, outputW, outputH, circle)
    transformedCanvas.width = 0
    return canvas
  }, [transform, crop, outputW, outputH, circle])

  useEffect(() => {
    setCrop(fitCrop(aspect, imageAspect))
    setSize(null)
    setEstimatedSize(null)
  }, [transform, aspect, imageAspect])

  useEffect(() => {
    if (!loaded) return
    let cancelled = false
    setEstimating(true)
    const timer = setTimeout(() => {
      const canvas = buildExportCanvas()
      if (!canvas) {
        if (!cancelled) setEstimating(false)
        return
      }
      canvasToBlob(canvas, format, quality)
        .then((blob) => {
          if (!cancelled) {
            setEstimatedSize(blob.size)
            setEstimating(false)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setEstimatedSize(null)
            setEstimating(false)
          }
        })
        .finally(() => {
          canvas.width = 0
        })
    }, 500)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [loaded, buildExportCanvas, format, quality])

  const exportImage = async () => {
    const canvas = buildExportCanvas()
    if (!canvas) return
    try {
      const blob = await canvasToBlob(canvas, format, quality)
      const extension = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'
      downloadBlob(blob, `photo-${outputW}x${outputH}.${extension}`)
    } catch {
      setError('Не удалось сохранить файл.')
    } finally {
      canvas.width = 0
    }
  }

  const stripExif = async () => {
    if (!file) return
    try {
      const stripped = stripJpegExif(await file.arrayBuffer())
      if (!stripped) {
        setError('Не удалось прочитать JPEG.')
        return
      }
      const clean = new Uint8Array(stripped)
      downloadBlob(new Blob([clean.buffer], { type: 'image/jpeg' }), 'photo-noexif.jpg')
    } catch {
      setError('Не удалось удалить EXIF.')
    }
  }

  const applyTransform = (patch: Partial<Transform>) => {
    setTransform((prev) => ({ ...prev, ...patch }))
  }

  const rotate = (direction: 1 | -1) => {
    const quarter = ((transform.quarter + direction + 4) % 4) as Transform['quarter']
    applyTransform({ quarter })
  }

  const applyAspect = (value: number | null, isCircle = false) => {
    setAspect(value)
    setCircle(isCircle)
    setCrop(fitCrop(value, imageAspect))
    setSize(null)
    setEstimatedSize(null)
    if (isCircle) setFormat('image/png')
  }

  const handleCrop = (next: Crop) => {
    setCrop(next)
    setSize(null)
    setEstimatedSize(null)
  }

  const ratio = cropPixels.height / cropPixels.width

  const handleWidth = (next: number) => {
    setSize({ width: next, height: keepRatio ? Math.max(1, Math.round(next * ratio)) : outputH })
  }

  const handleHeight = (next: number) => {
    setSize({
      width: keepRatio ? Math.max(1, Math.round(next / ratio)) : outputW,
      height: next,
    })
  }

  const handleKeepRatio = (value: boolean) => {
    setKeepRatio(value)
    if (value) {
      setSize({ width: outputW, height: Math.max(1, Math.round(outputW * ratio)) })
    }
  }

  const handleScale = (scale: number) => {
    setSize({
      width: Math.max(1, Math.round(cropPixels.width * scale)),
      height: Math.max(1, Math.round(cropPixels.height * scale)),
    })
  }

  const resetSize = () => setSize(null)

  const resetAll = () => {
    setTransform(DEFAULT_TRANSFORM)
    setAspect(null)
    setCircle(false)
    setCrop(fitCrop(null))
    setSize(null)
    setKeepRatio(true)
    setFormat('image/jpeg')
    setQuality(0.85)
    setEstimatedSize(null)
  }

  return {
    fileName,
    file,
    loading,
    error,
    loaded,
    fullSize,
    transform,
    crop,
    aspect,
    imageAspect,
    circle,
    format,
    quality,
    keepRatio,
    estimatedSize,
    estimating,
    exif,
    outputW,
    outputH,
    previewRef,
    setFormat,
    setQuality,
    handleFile,
    exportImage,
    stripExif,
    applyTransform,
    rotate,
    applyAspect,
    handleCrop,
    handleWidth,
    handleHeight,
    handleKeepRatio,
    handleScale,
    resetSize,
    resetAll,
  }
}
