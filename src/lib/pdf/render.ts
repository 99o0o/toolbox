import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { ptToMm } from './units'

let workerReady = false

async function pdfjs() {
  const lib = await import('pdfjs-dist')
  if (!workerReady) {
    lib.GlobalWorkerOptions.workerSrc = workerUrl
    workerReady = true
  }
  return lib
}

export async function openPdf(file: File): Promise<{ doc: PDFDocumentProxy; destroy: () => Promise<void> }> {
  const lib = await pdfjs()
  const data = new Uint8Array(await file.arrayBuffer())
  const task = lib.getDocument({ data })
  const doc = await task.promise
  return { doc, destroy: () => task.destroy() }
}

export type PageSize = { widthMm: number; heightMm: number }

export async function readPageSize(doc: PDFDocumentProxy, pageNumber: number): Promise<PageSize> {
  const page = await doc.getPage(pageNumber)
  const viewport = page.getViewport({ scale: 1 })
  return { widthMm: ptToMm(viewport.width), heightMm: ptToMm(viewport.height) }
}

export async function renderPageThumbnail(
  doc: PDFDocumentProxy,
  pageNumber: number,
  maxWidth = 180,
): Promise<string> {
  const page = await doc.getPage(pageNumber)
  const base = page.getViewport({ scale: 1 })
  const scale = Math.min(1, maxWidth / base.width)
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(viewport.width))
  canvas.height = Math.max(1, Math.ceil(viewport.height))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas недоступен')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  try {
    await page.render({ canvas, viewport }).promise
    return canvas.toDataURL('image/jpeg', 0.7)
  } finally {
    canvas.width = 0
    canvas.height = 0
  }
}
