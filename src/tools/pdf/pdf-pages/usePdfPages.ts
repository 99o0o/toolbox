import { useCallback, useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import { formatFileSize, formatNumber } from '@/lib/format'
import { describePdfError } from '@/lib/pdf/errors'
import { extractPdfPages } from '@/lib/pdf/extract'
import { invertSelection, moveItem, removeItem, selectAll, selectedInOrder } from '@/lib/pdf/pages'
import { openPdf, readPageSize, renderPageThumbnail, type PageSize } from '@/lib/pdf/render'
import type { PDFDocumentProxy } from 'pdfjs-dist'

export const THUMB_LIMIT = 60

export default function usePdfPages() {
  const [file, setFile] = useState<File | null>(null)
  const [pages, setPages] = useState<number[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [sizes, setSizes] = useState<Record<number, PageSize>>({})
  const [thumbs, setThumbs] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState('')
  const docRef = useRef<{ doc: PDFDocumentProxy; destroy: () => Promise<void> } | null>(null)
  const runRef = useRef(0)

  const reset = useCallback(() => {
    runRef.current += 1
    void docRef.current?.destroy().catch(() => {})
    docRef.current = null
    setFile(null)
    setPages([])
    setSelected(new Set())
    setSizes({})
    setThumbs({})
    setLoading(false)
    setExtracting(false)
    setError('')
    setResult('')
  }, [])

  useEffect(
    () => () => {
      runRef.current += 1
      void docRef.current?.destroy().catch(() => {})
    },
    [],
  )

  const load = useCallback(async (next: File) => {
    if (!next.name.toLowerCase().endsWith('.pdf') && next.type !== 'application/pdf') {
      setError('Выберите файл PDF')
      return
    }
    runRef.current += 1
    const run = runRef.current
    void docRef.current?.destroy().catch(() => {})
    docRef.current = null
    setFile(next)
    setPages([])
    setSelected(new Set())
    setSizes({})
    setThumbs({})
    setLoading(true)
    setExtracting(false)
    setError('')
    setResult('')

    try {
      const opened = await openPdf(next)
      if (run !== runRef.current) {
        void opened.destroy().catch(() => {})
        return
      }
      docRef.current = opened
      const doc = opened.doc
      const order = Array.from({ length: doc.numPages }, (_, index) => index + 1)
      setPages(order)
      setSelected(new Set(order))
      setLoading(false)

      const limit = Math.min(doc.numPages, THUMB_LIMIT)
      for (let page = 1; page <= limit; page += 1) {
        if (run !== runRef.current) return
        try {
          const [size, thumb] = await Promise.all([
            readPageSize(doc, page),
            renderPageThumbnail(doc, page),
          ])
          if (run !== runRef.current) return
          setSizes((prev) => ({ ...prev, [page]: size }))
          setThumbs((prev) => ({ ...prev, [page]: thumb }))
        } catch {
          // одна страница не отрисовалась — остальные всё равно показываем
        }
      }
    } catch (err) {
      if (run !== runRef.current) return
      setLoading(false)
      setFile(null)
      setError(describePdfError(err))
    }
  }, [])

  const toggle = useCallback((page: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(page)) next.delete(page)
      else next.add(page)
      return next
    })
  }, [])

  const selectEverything = useCallback(() => {
    setSelected(selectAll(pages))
  }, [pages])

  const selectNothing = useCallback(() => {
    setSelected(new Set())
  }, [])

  const invert = useCallback(() => {
    setSelected((prev) => invertSelection(pages, prev))
  }, [pages])

  const move = useCallback((page: number, delta: number) => {
    setPages((prev) => {
      const index = prev.indexOf(page)
      if (index < 0) return prev
      return moveItem(prev, index, index + delta)
    })
  }, [])

  const remove = useCallback((page: number) => {
    setPages((prev) => removeItem(prev, page))
    setSelected((prev) => {
      const next = new Set(prev)
      next.delete(page)
      return next
    })
  }, [])

  const extract = useCallback(async () => {
    if (!file) return
    const chosen = selectedInOrder(pages, selected)
    if (!chosen.length) {
      setError('Выберите хотя бы одну страницу')
      return
    }
    setExtracting(true)
    setError('')
    setResult('')
    try {
      const blob = await extractPdfPages(file, chosen)
      const base = file.name.replace(/\.pdf$/i, '') || 'document'
      downloadBlob(blob, `${base}-pages.pdf`)
      setResult(
        `Готово: ${formatNumber(chosen.length, 0)} стр., ${formatFileSize(blob.size)}. Файл ${base}-pages.pdf скачан.`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось извлечь страницы')
    } finally {
      setExtracting(false)
    }
  }, [file, pages, selected])

  return {
    file,
    pages,
    selected,
    sizes,
    thumbs,
    loading,
    extracting,
    error,
    result,
    load,
    reset,
    toggle,
    selectEverything,
    selectNothing,
    invert,
    move,
    remove,
    extract,
  }
}
