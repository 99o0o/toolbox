import { describe, expect, it } from 'vitest'
import {
  censorImageData,
  clampRect,
  normalizeRect,
  pixelBlockSize,
  pixelRect,
} from './annotate'

describe('normalizeRect', () => {
  it('строит рамку из любых двух точек', () => {
    for (const rect of [normalizeRect(0.2, 0.3, 0.8, 0.9), normalizeRect(0.8, 0.9, 0.2, 0.3)]) {
      expect(rect.x).toBeCloseTo(0.2, 6)
      expect(rect.y).toBeCloseTo(0.3, 6)
      expect(rect.w).toBeCloseTo(0.6, 6)
      expect(rect.h).toBeCloseTo(0.6, 6)
    }
  })

  it('обрезает рамку по краям', () => {
    expect(normalizeRect(-0.2, -0.1, 1.3, 1.2)).toEqual({ x: 0, y: 0, w: 1, h: 1 })
    expect(normalizeRect(0.5, 0.5, 0.5, 0.5)).toEqual({ x: 0.5, y: 0.5, w: 0, h: 0 })
  })
})

describe('clampRect', () => {
  it('сдвигает рамку внутрь холста', () => {
    expect(clampRect({ x: -0.5, y: 0.8, w: 0.7, h: 0.4 })).toEqual({
      x: 0,
      y: 0.6,
      w: 0.7,
      h: 0.4,
    })
  })

  it('не выпускает размер за единицу', () => {
    expect(clampRect({ x: 0.5, y: 0.5, w: 2, h: 3 })).toEqual({ x: 0, y: 0, w: 1, h: 1 })
  })
})

describe('pixelRect', () => {
  it('переводит доли в пиксели', () => {
    expect(pixelRect({ x: 0.1, y: 0.2, w: 0.5, h: 0.5 }, 200, 100)).toEqual({
      x: 20,
      y: 20,
      w: 100,
      h: 50,
    })
  })
})

describe('pixelBlockSize', () => {
  it('считает сторону блока', () => {
    expect(pixelBlockSize(280, 140)).toBe(12)
    expect(pixelBlockSize(120, 120, 4)).toBe(30)
    expect(pixelBlockSize(5, 5)).toBe(1)
    expect(pixelBlockSize(0, 0)).toBe(1)
  })
})

function filled(width: number, height: number, color: number[]): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let i = 0; i < data.length; i += 4) {
    data[i] = color[0]
    data[i + 1] = color[1]
    data[i + 2] = color[2]
    data[i + 3] = color[3]
  }
  return data
}

describe('censorImageData', () => {
  it('чёрная полоса закрашивает только рамку', () => {
    const data = filled(4, 2, [100, 150, 200, 255])
    censorImageData(data, 4, 2, { x: 0, y: 0, w: 0.5, h: 1 }, 'bar')
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        const at = (row * 4 + col) * 4
        expect(Array.from(data.slice(at, at + 4))).toEqual([0, 0, 0, 255])
      }
      for (let col = 2; col < 4; col += 1) {
        const at = (row * 4 + col) * 4
        expect(Array.from(data.slice(at, at + 4))).toEqual([100, 150, 200, 255])
      }
    }
  })

  it('пикселизация усредняет блок', () => {
    const data = new Uint8ClampedArray([
      255, 0, 0, 255, 255, 0, 0, 255,
      0, 0, 0, 255, 0, 0, 0, 255,
    ])
    censorImageData(data, 2, 2, { x: 0, y: 0, w: 1, h: 1 }, 'pixels', { blocks: 1 })
    for (let i = 0; i < data.length; i += 4) {
      expect(Array.from(data.slice(i, i + 4))).toEqual([128, 0, 0, 255])
    }
  })

  it('блюр не меняет однородную область', () => {
    const data = filled(6, 6, [10, 20, 30, 255])
    censorImageData(data, 6, 6, { x: 0, y: 0, w: 1, h: 1 }, 'blur', { blurRadius: 2 })
    for (let i = 0; i < data.length; i += 4) {
      expect(Array.from(data.slice(i, i + 4))).toEqual([10, 20, 30, 255])
    }
  })

  it('пустая рамка ничего не делает', () => {
    const data = filled(4, 4, [1, 2, 3, 255])
    censorImageData(data, 4, 4, { x: 0, y: 0, w: 0, h: 0 }, 'bar')
    expect(Array.from(data)).toEqual(Array.from(filled(4, 4, [1, 2, 3, 255])))
  })
})
