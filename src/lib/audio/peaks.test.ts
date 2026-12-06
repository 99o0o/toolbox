import { describe, expect, it } from 'vitest'
import {
  clampScroll,
  computePeaks,
  maxScroll,
  normalizeSelection,
  timeToX,
  visibleDuration,
  windowPeaks,
  xToTime,
  type Peak,
} from './peaks'

describe('computePeaks', () => {
  it('делит сигнал на равные корзины с минимумом и максимумом', () => {
    const peaks = computePeaks(new Float32Array([1, -1, 0.5, -0.5]), 2)
    expect(peaks).toEqual([
      { min: -1, max: 1 },
      { min: -0.5, max: 0.5 },
    ])
  })

  it('возвращает нули для пустого сигнала и пустой список для нуля колонок', () => {
    expect(computePeaks(new Float32Array([]), 2)).toEqual([
      { min: 0, max: 0 },
      { min: 0, max: 0 },
    ])
    expect(computePeaks(new Float32Array([1]), 0)).toEqual([])
  })
})

describe('windowPeaks', () => {
  const peaks: Peak[] = [
    { min: -1, max: 1 },
    { min: -0.5, max: 0.5 },
    { min: -0.2, max: 0.2 },
    { min: -0.1, max: 0.1 },
  ]

  it('берёт только видимое окно', () => {
    expect(windowPeaks(peaks, 0, 0.5, 2)).toEqual([
      { min: -1, max: 1 },
      { min: -0.5, max: 0.5 },
    ])
  })

  it('не выходит за границы и понимает перевёрнутое окно', () => {
    expect(windowPeaks(peaks, 1, 0, 2)).toEqual(windowPeaks(peaks, 0, 1, 2))
    expect(windowPeaks([], 0, 1, 2)).toEqual([])
  })
})

describe('зум и прокрутка', () => {
  it('ограничивает зум 1–16×', () => {
    expect(visibleDuration(100, 1)).toBe(100)
    expect(visibleDuration(100, 16)).toBe(6.25)
    expect(visibleDuration(100, 99)).toBe(6.25)
    expect(maxScroll(100, 1)).toBe(0)
    expect(maxScroll(100, 4)).toBe(75)
  })

  it('держит прокрутку в допустимых пределах', () => {
    expect(clampScroll(-5, 100, 4)).toBe(0)
    expect(clampScroll(200, 100, 4)).toBe(75)
    expect(clampScroll(30, 100, 4)).toBe(30)
  })
})

describe('координаты волны', () => {
  it('переводит время в пиксели и обратно', () => {
    expect(timeToX(5, 2, 10, 500)).toBe(150)
    expect(xToTime(150, 2, 10, 500)).toBe(5)
    expect(timeToX(5, 2, 10, 0)).toBe(0)
  })
})

describe('normalizeSelection', () => {
  it('сортирует и обрезает выделение', () => {
    expect(normalizeSelection(5, 2, 10)).toEqual({ start: 2, end: 5 })
    expect(normalizeSelection(-2, 20, 10)).toEqual({ start: 0, end: 10 })
  })

  it('отбрасывает пустое выделение и нулевую длительность', () => {
    expect(normalizeSelection(3, 3.001, 10)).toBeNull()
    expect(normalizeSelection(1, 2, 0)).toBeNull()
  })
})
