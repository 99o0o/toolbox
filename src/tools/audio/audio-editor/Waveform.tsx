import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { Channels } from '@/lib/audio/edit'
import {
  computePeaks,
  normalizeSelection,
  timeToX,
  visibleDuration,
  windowPeaks,
  xToTime,
  type Selection,
} from '@/lib/audio/peaks'

const ROW_HEIGHT = 56
const PEAK_BUCKETS = 8192

type WaveformProps = {
  channels: Channels
  duration: number
  zoom: number
  scroll: number
  selection: Selection | null
  playhead: number
  onSeek: (time: number) => void
  onSelect: (selection: Selection | null) => void
}

export default function Waveform({
  channels,
  duration,
  zoom,
  scroll,
  selection,
  playhead,
  onSeek,
  onSelect,
}: WaveformProps) {
  const boxRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dragRef = useRef<{ x: number; time: number; moved: boolean } | null>(null)
  const [width, setWidth] = useState(0)

  const peaks = useMemo(
    () => channels.map((channel) => computePeaks(channel, PEAK_BUCKETS)),
    [channels],
  )
  const height = Math.max(1, channels.length) * ROW_HEIGHT

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const observer = new ResizeObserver((entries) => {
      const next = Math.max(0, Math.floor(entries[0].contentRect.width))
      setWidth(next)
    })
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || width <= 0) return
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    canvas.style.height = `${height}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(0, 0, width, height)

    const visible = visibleDuration(duration, zoom)
    const from = duration > 0 ? scroll / duration : 0
    const to = duration > 0 ? (scroll + visible) / duration : 1
    const columns = Math.max(1, Math.floor(width))

    for (let ch = 0; ch < channels.length; ch += 1) {
      const top = ch * ROW_HEIGHT
      const center = top + ROW_HEIGHT / 2
      const amplitude = ROW_HEIGHT / 2 - 5

      if (ch > 0) {
        ctx.strokeStyle = '#e2e8f0'
        ctx.beginPath()
        ctx.moveTo(0, top)
        ctx.lineTo(width, top)
        ctx.stroke()
      }

      ctx.strokeStyle = '#e2e8f0'
      ctx.beginPath()
      ctx.moveTo(0, center)
      ctx.lineTo(width, center)
      ctx.stroke()

      const data = windowPeaks(peaks[ch] ?? [], from, to, columns)
      ctx.fillStyle = '#64748b'
      for (let x = 0; x < data.length; x += 1) {
        const y1 = center - data[x].max * amplitude
        const y2 = center - data[x].min * amplitude
        ctx.fillRect(x, y1, 1, Math.max(1, y2 - y1))
      }
    }

    if (selection && visible > 0) {
      const x1 = Math.max(0, Math.min(width, timeToX(selection.start, scroll, visible, width)))
      const x2 = Math.max(0, Math.min(width, timeToX(selection.end, scroll, visible, width)))
      if (x2 > x1) {
        ctx.fillStyle = 'rgba(37, 99, 235, 0.18)'
        ctx.fillRect(x1, 0, x2 - x1, height)
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.65)'
        ctx.beginPath()
        ctx.moveTo(x1, 0)
        ctx.lineTo(x1, height)
        ctx.moveTo(x2, 0)
        ctx.lineTo(x2, height)
        ctx.stroke()
      }
    }

    if (visible > 0) {
      const playX = timeToX(playhead, scroll, visible, width)
      if (playX >= 0 && playX <= width) {
        ctx.strokeStyle = '#dc2626'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(playX, 0)
        ctx.lineTo(playX, height)
        ctx.stroke()
        ctx.lineWidth = 1
      }
    }

    ctx.strokeStyle = '#cbd5e1'
    ctx.strokeRect(0.5, 0.5, width - 1, height - 1)
  }, [channels, peaks, width, height, duration, zoom, scroll, selection, playhead])

  const pointAt = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left))
    const visible = visibleDuration(duration, zoom)
    return { x, time: xToTime(x, scroll, visible, rect.width) }
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (duration <= 0) return
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // синтетические события и старые браузеры могут не поддержать захват
    }
    const point = pointAt(event)
    dragRef.current = { x: point.x, time: point.time, moved: false }
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const point = pointAt(event)
    if (Math.abs(point.x - drag.x) > 3) drag.moved = true
    if (drag.moved) onSelect(normalizeSelection(drag.time, point.time, duration))
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag) return
    const point = pointAt(event)
    if (drag.moved) {
      onSelect(normalizeSelection(drag.time, point.time, duration))
    } else {
      onSelect(null)
      onSeek(point.time)
    }
  }

  return (
    <div ref={boxRef} className="w-full min-w-0 overflow-hidden rounded border border-neutral-200">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Волна аудио. Клик — переход, протяжка — выделение."
        className="block w-full cursor-crosshair touch-none select-none"
        style={{ width: '100%', height }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current = null
        }}
      />
    </div>
  )
}
