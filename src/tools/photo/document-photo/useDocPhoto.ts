import { useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import {
  A4,
  DOC_DPI,
  getDocSize,
  mmToPt,
  photoPixels,
  planSheet,
  type DocSizeId,
} from '@/lib/image/docPhoto'
import { canvasToBlob, loadImage } from '@/lib/image/load'

const SOURCE_MAX = 4000
const SINGLE_PREVIEW = 180
const SHEET_SCALE = 2

export default function useDocPhoto() {
  const [sizeId, setSizeId] = useState<DocSizeId>('35x45')
  const [copies, setCopies] = useState(6)
  const [marginMm, setMarginMm] = useState(10)
  const [gapMm, setGapMm] = useState(5)
  const [source, setSource] = useState<HTMLCanvasElement | null>(null)
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const photoCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const sheetCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const docRef = useRef<HTMLCanvasElement | null>(null)

  const size = getDocSize(sizeId)
  const pixels = photoPixels(size, DOC_DPI)
  const plan = planSheet({
    widthMm: size.widthMm,
    heightMm: size.heightMm,
    copies,
    marginMm,
    gapMm,
  })

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const canvas = await loadImage(file, SOURCE_MAX)
      if (source) {
        source.width = 0
        source.height = 0
      }
      setSource(canvas)
      setFileName(file.name)
    } catch {
      setError('Не удалось открыть файл. Нужна картинка PNG, JPG или WEBP.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const single = photoCanvasRef.current
    const sheet = sheetCanvasRef.current
    if (docRef.current) {
      docRef.current.width = 0
      docRef.current.height = 0
      docRef.current = null
    }
    if (single) {
      single.width = 0
      single.height = 0
    }
    if (sheet) {
      sheet.width = 0
      sheet.height = 0
    }
    if (!source) return

    const doc = document.createElement('canvas')
    doc.width = pixels.width
    doc.height = pixels.height
    const context = doc.getContext('2d')
    if (!context) return
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, doc.width, doc.height)
    const scale = Math.max(doc.width / source.width, doc.height / source.height)
    const sw = doc.width / scale
    const sh = doc.height / scale
    context.imageSmoothingQuality = 'high'
    context.drawImage(
      source,
      (source.width - sw) / 2,
      (source.height - sh) / 2,
      sw,
      sh,
      0,
      0,
      doc.width,
      doc.height,
    )
    docRef.current = doc

    if (single) {
      single.width = SINGLE_PREVIEW
      single.height = Math.round((SINGLE_PREVIEW * doc.height) / doc.width)
      single.getContext('2d')?.drawImage(doc, 0, 0, single.width, single.height)
    }

    if (sheet) {
      sheet.width = Math.round(A4.widthMm * SHEET_SCALE)
      sheet.height = Math.round(A4.heightMm * SHEET_SCALE)
      const sheetContext = sheet.getContext('2d')
      if (sheetContext) {
        sheetContext.fillStyle = '#ffffff'
        sheetContext.fillRect(0, 0, sheet.width, sheet.height)
        sheetContext.strokeStyle = '#d4d4d4'
        sheetContext.strokeRect(0.5, 0.5, sheet.width - 1, sheet.height - 1)
        const pagePlan = planSheet({
          widthMm: size.widthMm,
          heightMm: size.heightMm,
          copies,
          marginMm,
          gapMm,
        })
        pagePlan.positions
          .filter((position) => position.page === 0)
          .forEach((position) => {
            sheetContext.drawImage(
              doc,
              position.xMm * SHEET_SCALE,
              position.yMm * SHEET_SCALE,
              size.widthMm * SHEET_SCALE,
              size.heightMm * SHEET_SCALE,
            )
          })
      }
    }
  }, [source, size, copies, marginMm, gapMm, pixels.width, pixels.height])

  const exportJpg = async () => {
    const doc = docRef.current
    if (!doc) return
    try {
      const blob = await canvasToBlob(doc, 'image/jpeg', 0.92)
      downloadBlob(blob, `document-${size.id}.jpg`)
    } catch {
      setError('Не удалось сохранить JPG.')
    }
  }

  const exportPdf = async () => {
    const doc = docRef.current
    if (!doc || exporting) return
    if (plan.perPage === 0) {
      setError('Фото больше листа A4 — уменьшите размер или поля.')
      return
    }
    setExporting(true)
    setError('')
    try {
      const { PDFDocument } = await import('pdf-lib')
      const pdf = await PDFDocument.create()
      pdf.setTitle('Фото на документы')
      pdf.setProducer('Toolbox')
      const jpeg = await canvasToBlob(doc, 'image/jpeg', 0.92)
      const image = await pdf.embedJpg(await jpeg.arrayBuffer())
      const pageWidth = mmToPt(A4.widthMm)
      const pageHeight = mmToPt(A4.heightMm)
      const photoWidth = mmToPt(size.widthMm)
      const photoHeight = mmToPt(size.heightMm)

      for (let pageIndex = 0; pageIndex < plan.pages; pageIndex += 1) {
        const page = pdf.addPage([pageWidth, pageHeight])
        plan.positions
          .filter((position) => position.page === pageIndex)
          .forEach((position) => {
            page.drawImage(image, {
              x: mmToPt(position.xMm),
              y: pageHeight - mmToPt(position.yMm) - photoHeight,
              width: photoWidth,
              height: photoHeight,
            })
          })
      }

      const bytes = await pdf.save()
      const blob = new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' })
      downloadBlob(blob, `document-${size.id}.pdf`)
    } catch {
      setError('Не удалось собрать PDF.')
    } finally {
      setExporting(false)
    }
  }

  return {
    sizeId,
    size,
    copies,
    marginMm,
    gapMm,
    pixels,
    plan,
    source,
    fileName,
    loading,
    exporting,
    error,
    photoCanvasRef,
    sheetCanvasRef,
    setSizeId,
    setCopies,
    setMarginMm,
    setGapMm,
    handleFile,
    exportJpg,
    exportPdf,
  }
}
