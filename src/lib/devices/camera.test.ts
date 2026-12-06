import { describe, expect, it } from 'vitest'
import {
  CAMERA_RESOLUTIONS,
  DEFAULT_CAMERA_RESOLUTION_ID,
  cameraVideoConstraints,
  findCameraResolution,
} from './camera'

describe('CAMERA_RESOLUTIONS', () => {
  it('список не пустой и идёт по возрастанию площади', () => {
    expect(CAMERA_RESOLUTIONS.length).toBeGreaterThan(1)
    const areas = CAMERA_RESOLUTIONS.map((item) => item.width * item.height)
    expect(areas).toEqual([...areas].sort((a, b) => a - b))
  })

  it('у каждого разрешения положительные стороны и уникальный id', () => {
    const ids = new Set<string>()
    for (const resolution of CAMERA_RESOLUTIONS) {
      expect(resolution.width).toBeGreaterThan(0)
      expect(resolution.height).toBeGreaterThan(0)
      expect(resolution.label).toContain('×')
      ids.add(resolution.id)
    }
    expect(ids.size).toBe(CAMERA_RESOLUTIONS.length)
  })
})

describe('findCameraResolution', () => {
  it('находит разрешение по id', () => {
    const resolution = findCameraResolution('1920x1080')
    expect(resolution.width).toBe(1920)
    expect(resolution.height).toBe(1080)
  })

  it('на неизвестном id отдаёт значение по умолчанию', () => {
    const fallback = findCameraResolution('unknown')
    expect(fallback.id).toBe(DEFAULT_CAMERA_RESOLUTION_ID)
  })
})

describe('cameraVideoConstraints', () => {
  it('передаёт размеры как ideal', () => {
    const constraints = cameraVideoConstraints('640x480')
    expect(constraints).toEqual({
      width: { ideal: 640 },
      height: { ideal: 480 },
    })
  })

  it('для неизвестного id тоже даёт валидные границы', () => {
    const constraints = cameraVideoConstraints('nope')
    expect(constraints.width).toEqual({ ideal: 1280 })
    expect(constraints.height).toEqual({ ideal: 720 })
  })
})
