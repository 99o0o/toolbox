import { canvasToBlob, loadImage } from '@/lib/image/load'
import { planPhotoPage, type Crop, type PhotoPageOptions } from './units'

const JPEG_QUALITY = 0.9

function renderJpegSource(source: HTMLCanvasElement, crop?: Crop): HTMLCanvasElement {
  const width = Math.max(1, Math.round(crop ? crop.width : source.width))
  const height = Math.max(1, Math.round(crop ? crop.height : source.height))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas недоступен')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  const sx = crop ? Math.round(crop.x) : 0
  const sy = crop ? Math.round(crop.y) : 0
  const sw = crop ? Math.round(crop.width) : source.width
  const sh = crop ? Math.round(crop.height) : source.height
  context.drawImage(source, sx, sy, sw, sh, 0, 0, width, height)
  return canvas
}

export async function buildPhotoPdf(
  files: File[],
  options: PhotoPageOptions,
  onProgress?: (done: number, total: number) => void,
): Promise<Blob> {
  if (!files.length) throw new Error('Добавьте хотя бы одно изображение')
  const { PDFDocument } = await import('pdf-lib')
  const pdf = await PDFDocument.create()
  pdf.setTitle('Фотографии')
  pdf.setProducer('Toolbox')

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index]
    if (!file.type.startsWith('image/')) {
      throw new Error(`«${file.name}» — не изображение`)
    }
    const source = await loadImage(file)
    try {
      const plan = planPhotoPage(source.width, source.height, options)
      const needsCopy = Boolean(plan.crop) || file.type !== 'image/jpeg'
      const prepared = needsCopy ? renderJpegSource(source, plan.crop) : source
      try {
        const blob = await canvasToBlob(prepared, 'image/jpeg', JPEG_QUALITY)
        const image = await pdf.embedJpg(await blob.arrayBuffer())
        const page = pdf.addPage([plan.page.width, plan.page.height])
        page.drawImage(image, plan.rect)
      } finally {
        if (prepared !== source) {
          prepared.width = 0
          prepared.height = 0
        }
      }
    } finally {
      source.width = 0
      source.height = 0
    }
    onProgress?.(index + 1, files.length)
    await new Promise((resolve) => setTimeout(resolve, 0))
  }

  const bytes = await pdf.save()
  return new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' })
}
