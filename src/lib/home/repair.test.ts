import { describe, expect, it } from 'vitest'
import { paintLiters, roomAreas, tileCount, wallpaperRolls } from './repair'

const ROOM = { lengthM: 4, widthM: 3, heightM: 2.7, openingsM2: 2 }

describe('roomAreas', () => {
  it('считает периметр, стены, потолок и пол', () => {
    const areas = roomAreas(ROOM)
    expect(areas.perimeterM).toBe(14)
    expect(areas.wallM2).toBeCloseTo(35.8, 6)
    expect(areas.ceilingM2).toBe(12)
    expect(areas.floorM2).toBe(12)
  })

  it('не уходит в минус при больших проёмах', () => {
    expect(roomAreas({ ...ROOM, openingsM2: 100 }).wallM2).toBe(0)
  })
})

describe('wallpaperRolls', () => {
  it('считает рулоны 0,53 × 10 м', () => {
    const result = wallpaperRolls(ROOM, { rollWidthM: 0.53, rollLengthM: 10, repeatM: 0 })
    expect(result.strips).toBe(27)
    expect(result.stripsPerRoll).toBe(3)
    expect(result.rolls).toBe(9)
  })

  it('учитывает раппорт', () => {
    const room = { ...ROOM, heightM: 2.9 }
    const result = wallpaperRolls(room, { rollWidthM: 0.53, rollLengthM: 10, repeatM: 0.5 })
    expect(result.stripsPerRoll).toBe(2)
    expect(result.rolls).toBe(14)
  })
})

describe('paintLiters', () => {
  it('считает литры с двумя слоями', () => {
    expect(paintLiters(35.8, 10, 2)).toBeCloseTo(7.16, 6)
  })

  it('не делит на ноль', () => {
    expect(paintLiters(10, 0, 2)).toBeNaN()
  })
})

describe('tileCount', () => {
  it('считает плитку с запасом', () => {
    expect(tileCount(10, 20, 20, 10)).toBe(275)
  })

  it('не считает нулевую плитку', () => {
    expect(tileCount(10, 0, 20, 10)).toBeNaN()
  })
})
