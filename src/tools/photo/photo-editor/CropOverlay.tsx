import { useRef, type PointerEvent } from 'react'
import { cropFromPoints, type Crop } from '@/lib/image/transform'

type CropOverlayProps = {
  crop: Crop
  aspect: number | null
  imageAspect: number
  circle: boolean
  onChange: (crop: Crop) => void
}

export default function CropOverlay({
  crop,
  aspect,
  imageAspect,
  circle,
  onChange,
}: CropOverlayProps) {
  const startRef = useRef<{ x: number; y: number } | null>(null)

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    }
  }

  const handleDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    startRef.current = point(event)
  }

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = startRef.current
    if (!start) return
    const current = point(event)
    if (Math.abs(current.x - start.x) < 0.005 && Math.abs(current.y - start.y) < 0.005) return
    onChange(cropFromPoints(start.x, start.y, current.x, current.y, aspect, imageAspect))
  }

  const handleUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    startRef.current = null
  }

  return (
    <div
      className="absolute inset-0 cursor-crosshair touch-none"
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
    >
      <div
        className="pointer-events-none absolute border-2 border-white"
        style={{
          left: `${crop.x * 100}%`,
          top: `${crop.y * 100}%`,
          width: `${crop.w * 100}%`,
          height: `${crop.h * 100}%`,
          borderRadius: circle ? '50%' : 0,
          boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.45)',
        }}
      />
    </div>
  )
}
