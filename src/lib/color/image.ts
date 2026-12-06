export type ImageSource = ImageBitmap | HTMLImageElement

async function decodeImage(file: File): Promise<ImageSource> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      // Safari и старые сборки — откатываемся на <img>.
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Не удалось открыть изображение'))
    }
    image.src = url
  })
}

/** Рисует картинку в canvas, уменьшая длинную сторону до maxSide. */
export function imageToCanvas(source: ImageSource, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(source.width * scale))
  canvas.height = Math.max(1, Math.round(source.height * scale))

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas недоступен')
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, canvas.width, canvas.height)

  if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) source.close()
  return canvas
}

export async function loadImageCanvas(file: File, maxSide = 4096): Promise<HTMLCanvasElement> {
  const source = await decodeImage(file)
  return imageToCanvas(source, maxSide)
}

export function canvasPixels(canvas: HTMLCanvasElement): ImageData {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Canvas недоступен')
  return context.getImageData(0, 0, canvas.width, canvas.height)
}
