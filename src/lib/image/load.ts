export type ImageFormat = 'image/jpeg' | 'image/png' | 'image/webp'

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      // Старые сборки — откатываемся на <img>, он тоже учитывает ориентацию.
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

function drawToCanvas(
  source: CanvasImageSource,
  width: number,
  height: number,
  maxSide: number,
): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas недоступен')
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas
}

export async function loadImage(file: File, maxSide = 6000): Promise<HTMLCanvasElement> {
  const source = await decode(file)
  const canvas = drawToCanvas(source, source.width, source.height, maxSide)
  if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) source.close()
  return canvas
}

export function downscaleCanvas(source: HTMLCanvasElement, maxSide: number): HTMLCanvasElement {
  if (Math.max(source.width, source.height) <= maxSide) return source
  return drawToCanvas(source, source.width, source.height, maxSide)
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: ImageFormat,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Не удалось закодировать изображение'))
      },
      type,
      type === 'image/png' ? undefined : quality,
    )
  })
}
