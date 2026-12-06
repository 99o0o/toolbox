import { useRef, type PointerEvent } from 'react'
import { normalizeRect, type Rect } from '@/lib/image/annotate'

type CensorOverlayProps = {
  rect: Rect | null
  onChange: (rect: Rect) => void
}

export default function CensorOverlay({ rect, onChange }: CensorOverlayProps) {
  const startRef = useRef<{ x: number; y: number } | null>(null)

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)),
      y: Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height)),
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
    onChange(normalizeRect(start.x, start.y, current.x, current.y))
  }

  const handleUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    startRef.current = null
  }

  return (
    <div
      className="absolute inset-0 cursor-crosshair touch-none select-none"
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
    >
      {rect && rect.w > 0.002 && rect.h > 0.002 ? (
        <div
          className="pointer-events-none absolute border-2 border-dashed border-white"
          style={{
            left: `${rect.x * 100}%`,
            top: `${rect.y * 100}%`,
            width: `${rect.w * 100}%`,
            height: `${rect.h * 100}%`,
            boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.6)',
          }}
        />
      ) : null}
    </div>
  )
}
