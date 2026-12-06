export type GradientType = 'linear' | 'radial'
export type GradientStop = { color: string; position: number }

export type GradientEndpoints = { x0: number; y0: number; x1: number; y1: number }

function round(value: number): number {
  return Math.round(value * 100) / 100
}

export function sortedStops(stops: GradientStop[]): GradientStop[] {
  return [...stops].sort((a, b) => a.position - b.position)
}

export function gradientCss(type: GradientType, angle: number, stops: GradientStop[]): string {
  const list = sortedStops(stops)
    .map((stop) => `${stop.color} ${round(stop.position)}%`)
    .join(', ')
  if (type === 'radial') return `radial-gradient(circle at 50% 50%, ${list})`
  return `linear-gradient(${round(angle)}deg, ${list})`
}

/** Координаты концов линейного градиента для canvas: 0° — снизу вверх. */
export function gradientEndpoints(angle: number, width: number, height: number): GradientEndpoints {
  const radians = (angle * Math.PI) / 180
  const dx = Math.sin(radians)
  const dy = -Math.cos(radians)
  const extent = (Math.abs(width * dx) + Math.abs(height * dy)) / 2
  const cx = width / 2
  const cy = height / 2
  return {
    x0: cx - dx * extent,
    y0: cy - dy * extent,
    x1: cx + dx * extent,
    y1: cy + dy * extent,
  }
}
