import { describePdfError } from './errors'

export async function extractPdfPages(file: File, pageNumbers: number[]): Promise<Blob> {
  if (!pageNumbers.length) throw new Error('Выберите хотя бы одну страницу')
  const { PDFDocument } = await import('pdf-lib')
  const bytes = await file.arrayBuffer()

  let source
  try {
    source = await PDFDocument.load(bytes)
  } catch (error) {
    throw new Error(describePdfError(error), { cause: error })
  }

  const total = source.getPageCount()
  const valid = pageNumbers.filter((page) => page >= 1 && page <= total)
  if (!valid.length) throw new Error('Выбранные страницы не найдены в PDF')

  const result = await PDFDocument.create()
  const copied = await result.copyPages(
    source,
    valid.map((page) => page - 1),
  )
  for (const page of copied) result.addPage(page)
  result.setProducer('Toolbox')

  const out = await result.save()
  return new Blob([out.slice().buffer as ArrayBuffer], { type: 'application/pdf' })
}
