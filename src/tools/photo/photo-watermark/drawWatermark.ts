import {
  fitImageWatermark,
  layoutWatermark,
  type WatermarkPosition,
} from '@/lib/image/watermark'

export type WatermarkSettings = {
  mode: 'text' | 'image'
  text: string
  textSize: number
  imageScale: number
  opacity: number
  margin: number
  position: WatermarkPosition
}

const FONT = '600 {size}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'

export function drawWatermark(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: WatermarkSettings,
  image: HTMLCanvasElement | null,
): void {
  const margin = Math.round(Math.min(width, height) * (settings.margin / 100))
  const opacity = settings.opacity / 100

  context.save()
  context.globalAlpha = opacity

  if (settings.mode === 'image') {
    if (!image) {
      context.restore()
      return
    }
    const size = fitImageWatermark(image.width, image.height, width, settings.imageScale / 100)
    const layout = layoutWatermark({
      canvasWidth: width,
      canvasHeight: height,
      contentWidth: size.width,
      contentHeight: size.height,
      position: settings.position,
      margin,
      opacity,
    })
    context.drawImage(image, layout.x, layout.y, layout.width, layout.height)
    context.restore()
    return
  }

  const text = settings.text.trim()
  if (!text) {
    context.restore()
    return
  }

  const fontSize = Math.max(8, Math.round(width * (settings.textSize / 100)))
  context.font = FONT.replace('{size}', String(fontSize))
  context.textBaseline = 'top'
  const textWidth = context.measureText(text).width
  const textHeight = fontSize * 1.2
  const layout = layoutWatermark({
    canvasWidth: width,
    canvasHeight: height,
    contentWidth: textWidth,
    contentHeight: textHeight,
    position: settings.position,
    margin,
    opacity,
  })

  context.fillStyle = '#ffffff'
  context.shadowColor = 'rgba(0, 0, 0, 0.45)'
  context.shadowBlur = Math.max(2, Math.round(fontSize * 0.12))
  context.shadowOffsetY = Math.max(1, Math.round(fontSize * 0.04))
  context.fillText(text, layout.x, layout.y)
  context.restore()
}
