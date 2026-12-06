import { describe, expect, it } from 'vitest'
import {
  AVATAR_SIZES,
  MAX_ZOOM,
  WIDE_SIZE,
  baseFrame,
  circleGeometry,
  clampOffset,
  clampZoom,
  frameAspect,
  frameCrop,
  outputSize,
} from './avatar'

describe('размеры и режимы', () => {
  it('квадратные пресеты 512 и 1024', () => {
    expect(AVATAR_SIZES).toEqual([512, 1024])
    expect(outputSize('square', 512)).toEqual({ width: 512, height: 512 })
    expect(outputSize('circle', 1024)).toEqual({ width: 1024, height: 1024 })
  })

  it('шапка всегда 1500×500', () => {
    expect(outputSize('wide', 1024)).toEqual(WIDE_SIZE)
    expect(frameAspect('wide')).toBe(3)
    expect(frameAspect('circle')).toBe(1)
  })

  it('неизвестный размер откатывается к 512', () => {
    expect(outputSize('square', 333)).toEqual({ width: 512, height: 512 })
  })
})

describe('baseFrame', () => {
  it('квадрат берётся по короткой стороне и центрируется', () => {
    expect(baseFrame(4000, 3000, 1)).toEqual({ x: 500, y: 0, width: 3000, height: 3000 })
    expect(baseFrame(3000, 4000, 1)).toEqual({ x: 0, y: 500, width: 3000, height: 3000 })
  })

  it('шапка 3:1 обрезает высокое фото по высоте', () => {
    const frame = baseFrame(4000, 3000, 3)
    expect(frame.width).toBe(4000)
    expect(frame.height).toBeCloseTo(4000 / 3)
    expect(frame.y).toBeCloseTo((3000 - 4000 / 3) / 2)
  })
})

describe('frameCrop', () => {
  it('без зума и сдвига совпадает с базовым кадром', () => {
    expect(frameCrop(4000, 3000, 1, 1, 0, 0)).toEqual({
      sx: 500,
      sy: 0,
      sw: 3000,
      sh: 3000,
    })
  })

  it('зум уменьшает видимую область', () => {
    const crop = frameCrop(4000, 3000, 1, 2, 0, 0)
    expect(crop.sw).toBe(1500)
    expect(crop.sh).toBe(1500)
    expect(crop.sx).toBe(1250)
    expect(crop.sy).toBe(750)
  })

  it('сдвиг не выходит за края фото', () => {
    const left = frameCrop(4000, 3000, 1, 2, -1, -1)
    expect(left.sx).toBe(0)
    expect(left.sy).toBe(0)
    const right = frameCrop(4000, 3000, 1, 2, 1, 1)
    expect(right.sx + right.sw).toBe(4000)
    expect(right.sy + right.sh).toBe(3000)
  })

  it('сдвиг больше единицы обрезается', () => {
    expect(frameCrop(4000, 3000, 1, 2, 50, -50)).toEqual(
      frameCrop(4000, 3000, 1, 2, 1, -1),
    )
  })

  it('зум ограничен снизу единицей и сверху максимумом', () => {
    expect(clampZoom(0.2)).toBe(1)
    expect(clampZoom(99)).toBe(MAX_ZOOM)
    expect(clampZoom(Number.NaN)).toBe(1)
    expect(frameCrop(1000, 1000, 1, 0.1, 0, 0).sw).toBe(1000)
  })

  it('сдвиг ограничен −1…1', () => {
    expect(clampOffset(-5)).toBe(-1)
    expect(clampOffset(5)).toBe(1)
    expect(clampOffset(Number.NaN)).toBe(0)
  })
})

describe('circleGeometry', () => {
  it('круг вписан в квадрат', () => {
    expect(circleGeometry(512, 512)).toEqual({ cx: 256, cy: 256, r: 256 })
  })

  it('в прямоугольнике радиус по короткой стороне', () => {
    expect(circleGeometry(1500, 500)).toEqual({ cx: 750, cy: 250, r: 250 })
  })
})
