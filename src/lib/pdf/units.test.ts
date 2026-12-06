import { describe, expect, it } from 'vitest'
import {
  A4_MM,
  coverCrop,
  fitRect,
  mmToPt,
  normalizeMargin,
  pageBox,
  planPhotoPage,
  ptToMm,
  type PhotoPageOptions,
} from './units'

const A4 = { width: mmToPt(A4_MM.width), height: mmToPt(A4_MM.height) }

const OPTIONS: PhotoPageOptions = {
  size: 'a4',
  orientation: 'auto',
  marginMm: 10,
  fit: 'contain',
}

describe('единицы', () => {
  it('переводит миллиметры в пункты и обратно', () => {
    expect(mmToPt(25.4)).toBeCloseTo(72, 6)
    expect(mmToPt(210)).toBeCloseTo(595.2756, 3)
    expect(ptToMm(mmToPt(297))).toBeCloseTo(297, 6)
  })

  it('обрезает поля до 0–50 мм', () => {
    expect(normalizeMargin(-5)).toBe(0)
    expect(normalizeMargin(80)).toBe(50)
    expect(normalizeMargin(Number.NaN)).toBe(0)
    expect(normalizeMargin(12)).toBe(12)
  })
})

describe('pageBox', () => {
  it('даёт А4 книжной и альбомной ориентации', () => {
    const portrait = pageBox(1000, 1400, OPTIONS)
    expect(portrait.width).toBeCloseTo(A4.width, 6)
    expect(portrait.height).toBeCloseTo(A4.height, 6)

    const landscape = pageBox(1000, 1400, { ...OPTIONS, orientation: 'landscape' })
    expect(landscape.width).toBeCloseTo(A4.height, 6)
    expect(landscape.height).toBeCloseTo(A4.width, 6)
  })

  it('авто-страница повторяет пропорции фото', () => {
    const page = pageBox(4000, 3000, { ...OPTIONS, size: 'auto' })
    expect(page.width).toBeCloseTo(3000, 6)
    expect(page.height).toBeCloseTo(2250, 6)
  })

  it('авто-ориентация выбирает альбом для широкого фото', () => {
    const page = pageBox(3000, 2000, OPTIONS)
    expect(page.width).toBeGreaterThan(page.height)
    const tall = pageBox(2000, 3000, OPTIONS)
    expect(tall.height).toBeGreaterThan(tall.width)
  })

  it('не принимает нулевой размер', () => {
    expect(() => pageBox(0, 100, OPTIONS)).toThrow()
  })
})

describe('fitRect', () => {
  it('вписывает с сохранением пропорций и центрирует', () => {
    const rect = fitRect(100, 50, A4, 10, 'contain')
    const margin = mmToPt(10)
    expect(rect.width).toBeCloseTo(A4.width - margin * 2, 6)
    expect(rect.height).toBeCloseTo(rect.width / 2, 6)
    expect(rect.x).toBeCloseTo(margin, 6)
    expect(rect.y).toBeCloseTo(margin + (A4.height - margin * 2 - rect.height) / 2, 6)
  })

  it('заполняет всю область при stretch', () => {
    const rect = fitRect(100, 50, A4, 10, 'stretch')
    const margin = mmToPt(10)
    expect(rect).toEqual({
      x: margin,
      y: margin,
      width: A4.width - margin * 2,
      height: A4.height - margin * 2,
    })
  })

  it('не выходит за поля', () => {
    const rect = fitRect(3000, 1000, A4, 20, 'contain')
    const margin = mmToPt(20)
    expect(rect.x).toBeGreaterThanOrEqual(margin - 1e-9)
    expect(rect.y).toBeGreaterThanOrEqual(margin - 1e-9)
    expect(rect.x + rect.width).toBeLessThanOrEqual(A4.width - margin + 1e-9)
    expect(rect.y + rect.height).toBeLessThanOrEqual(A4.height - margin + 1e-9)
  })
})

describe('coverCrop', () => {
  it('обрезает широкое фото по бокам', () => {
    expect(coverCrop(4000, 3000, 1000, 1000)).toEqual({
      x: 500,
      y: 0,
      width: 3000,
      height: 3000,
    })
  })

  it('обрезает высокое фото сверху и снизу', () => {
    expect(coverCrop(2000, 4000, 1000, 1000)).toEqual({
      x: 0,
      y: 1000,
      width: 2000,
      height: 2000,
    })
  })
})

describe('planPhotoPage', () => {
  it('для cover отдаёт область в полях и кроп', () => {
    const plan = planPhotoPage(4000, 3000, { ...OPTIONS, fit: 'cover', orientation: 'portrait' })
    const margin = mmToPt(10)
    expect(plan.rect.x).toBeCloseTo(margin, 6)
    expect(plan.rect.width).toBeCloseTo(A4.width - margin * 2, 6)
    expect(plan.crop?.height).toBeCloseTo(3000, 6)
  })

  it('для contain кроп не нужен', () => {
    expect(planPhotoPage(4000, 3000, OPTIONS).crop).toBeUndefined()
  })
})
