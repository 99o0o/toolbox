import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { downloadBlob } from '@/lib/download'
import {
  EMPTY_HISTORY,
  addPoint,
  clearHistory,
  commitStroke,
  redo,
  undo,
  type SketchHistory,
  type SketchPoint,
  type SketchStroke,
  type SketchTool,
} from '@/lib/image/sketch'
import { canvasToBlob } from '@/lib/image/load'

export const SKETCH_WIDTH = 1000
export const SKETCH_HEIGHT = 700

function colorFor(stroke: SketchStroke): string {
  return stroke.tool === 'eraser' ? '#ffffff' : stroke.color
}

function paintStroke(context: CanvasRenderingContext2D, stroke: SketchStroke) {
  if (!stroke.points.length) return
  context.strokeStyle = colorFor(stroke)
  context.fillStyle = colorFor(stroke)
  context.lineWidth = stroke.width
  context.lineCap = 'round'
  context.lineJoin = 'round'
  if (stroke.points.length === 1) {
    const point = stroke.points[0]
    context.beginPath()
    context.arc(point.x, point.y, stroke.width / 2, 0, Math.PI * 2)
    context.fill()
    return
  }
  context.beginPath()
  context.moveTo(stroke.points[0].x, stroke.points[0].y)
  stroke.points.slice(1).forEach((point) => context.lineTo(point.x, point.y))
  context.stroke()
}

export default function useSketchpad() {
  const [history, setHistory] = useState<SketchHistory>(EMPTY_HISTORY)
  const [tool, setTool] = useState<SketchTool>('brush')
  const [color, setColor] = useState('#111111')
  const [width, setWidth] = useState(6)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const currentRef = useRef<SketchStroke | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    history.done.forEach((stroke) => paintStroke(context, stroke))
  }, [history])

  const begin = (point: SketchPoint) => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const stroke: SketchStroke = {
      points: [{ x: Math.min(canvas.width, Math.max(0, point.x)), y: Math.min(canvas.height, Math.max(0, point.y)) }],
      color,
      width,
      tool,
    }
    currentRef.current = stroke
    paintStroke(context, stroke)
  }

  const extend = (point: SketchPoint) => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const current = currentRef.current
    if (!canvas || !context || !current) return
    const previous = current.points[current.points.length - 1]
    const next = addPoint(current, point, canvas.width, canvas.height)
    if (next === current) return
    const added = next.points[next.points.length - 1]
    currentRef.current = next
    context.strokeStyle = colorFor(current)
    context.lineWidth = current.width
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.beginPath()
    context.moveTo(previous.x, previous.y)
    context.lineTo(added.x, added.y)
    context.stroke()
  }

  const end = () => {
    const current = currentRef.current
    currentRef.current = null
    if (!current) return
    setHistory((prev) => commitStroke(prev, current))
  }

  const handleDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const bounds = event.currentTarget.getBoundingClientRect()
    begin({
      x: ((event.clientX - bounds.left) / bounds.width) * SKETCH_WIDTH,
      y: ((event.clientY - bounds.top) / bounds.height) * SKETCH_HEIGHT,
    })
  }

  const handleMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!currentRef.current) return
    const bounds = event.currentTarget.getBoundingClientRect()
    extend({
      x: ((event.clientX - bounds.left) / bounds.width) * SKETCH_WIDTH,
      y: ((event.clientY - bounds.top) / bounds.height) * SKETCH_HEIGHT,
    })
  }

  const handleUp = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    end()
  }

  const undoStroke = () => setHistory((prev) => undo(prev))
  const redoStroke = () => setHistory((prev) => redo(prev))
  const clear = () => {
    currentRef.current = null
    setHistory(clearHistory())
  }

  const exportPng = async () => {
    const canvas = canvasRef.current
    if (!canvas || exporting) return
    setExporting(true)
    setError('')
    try {
      const blob = await canvasToBlob(canvas, 'image/png', 1)
      downloadBlob(blob, 'sketch.png')
    } catch {
      setError('Не удалось сохранить рисунок.')
    } finally {
      setExporting(false)
    }
  }

  return {
    tool,
    color,
    width,
    exporting,
    error,
    canUndo: history.done.length > 0,
    canRedo: history.undone.length > 0,
    canvasRef,
    setTool,
    setColor,
    setWidth,
    handleDown,
    handleMove,
    handleUp,
    undoStroke,
    redoStroke,
    clear,
    exportPng,
  }
}
