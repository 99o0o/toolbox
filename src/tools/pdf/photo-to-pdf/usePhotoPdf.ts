import { useCallback, useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import { formatFileSize, formatNumber, parseNumber } from '@/lib/format'
import { moveItem } from '@/lib/pdf/pages'
import { buildPhotoPdf } from '@/lib/pdf/photoPdf'
import type { Fit, Orientation, PageSize } from '@/lib/pdf/units'

export type PhotoItem = {
  id: string
  file: File
  name: string
  size: number
  url: string
}

let nextId = 0

export default function usePhotoPdf() {
  const [items, setItems] = useState<PhotoItem[]>([])
  const [size, setSize] = useState<PageSize>('a4')
  const [orientation, setOrientation] = useState<Orientation>('auto')
  const [marginInput, setMarginInput] = useState('10')
  const [fit, setFit] = useState<Fit>('contain')
  const [building, setBuilding] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [error, setError] = useState('')
  const [result, setResult] = useState('')
  const itemsRef = useRef(items)
  itemsRef.current = items

  useEffect(
    () => () => {
      for (const item of itemsRef.current) URL.revokeObjectURL(item.url)
    },
    [],
  )

  const addFiles = useCallback((files: FileList | File[]) => {
    const list = Array.from(files)
    const images = list.filter((file) => file.type.startsWith('image/'))
    if (!images.length) {
      setError('Выберите изображения JPEG, PNG или WEBP')
      return
    }
    const skipped = list.length - images.length
    setError(skipped ? `Пропущено файлов не-изображений: ${formatNumber(skipped, 0)}` : '')
    setResult('')
    setItems((prev) => [
      ...prev,
      ...images.map((file) => ({
        id: `photo-${(nextId += 1)}`,
        file,
        name: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
      })),
    ])
  }, [])

  const move = useCallback((id: string, delta: number) => {
    setItems((prev) => {
      const index = prev.findIndex((item) => item.id === id)
      if (index < 0) return prev
      return moveItem(prev, index, index + delta)
    })
  }, [])

  const remove = useCallback((id: string) => {
    setItems((prev) => {
      const item = prev.find((entry) => entry.id === id)
      if (item) URL.revokeObjectURL(item.url)
      return prev.filter((entry) => entry.id !== id)
    })
    setResult('')
  }, [])

  const clear = useCallback(() => {
    setItems((prev) => {
      for (const item of prev) URL.revokeObjectURL(item.url)
      return []
    })
    setError('')
    setResult('')
  }, [])

  const build = useCallback(async () => {
    if (!items.length) {
      setError('Добавьте хотя бы одно изображение')
      return
    }
    setBuilding(true)
    setError('')
    setResult('')
    setProgress({ done: 0, total: items.length })
    try {
      const blob = await buildPhotoPdf(
        items.map((item) => item.file),
        { size, orientation, marginMm: parseNumber(marginInput), fit },
        (done, total) => setProgress({ done, total }),
      )
      downloadBlob(blob, 'photos.pdf')
      setResult(
        `Готово: ${formatNumber(items.length, 0)} стр., ${formatFileSize(blob.size)}. Файл photos.pdf скачан.`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось собрать PDF')
    } finally {
      setBuilding(false)
    }
  }, [items, size, orientation, marginInput, fit])

  return {
    items,
    size,
    orientation,
    marginInput,
    fit,
    building,
    progress,
    error,
    result,
    setSize,
    setOrientation,
    setMarginInput,
    setFit,
    addFiles,
    move,
    remove,
    clear,
    build,
  }
}
