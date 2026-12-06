import { describe, expect, it } from 'vitest'
import {
  A4,
  DOC_DPI,
  DOC_SIZES,
  getDocSize,
  mmToPt,
  mmToPx,
  photoPixels,
  planSheet,
} from './docPhoto'

describe('размеры документов', () => {
  it('все четыре размера в миллиметрах', () => {
    expect(DOC_SIZES.map((size) => size.id)).toEqual(['3x4', '35x45', '4x6', '2x2in'])
    expect(getDocSize('3x4')).toMatchObject({ widthMm: 30, heightMm: 40 })
    expect(getDocSize('35x45')).toMatchObject({ widthMm: 35, heightMm: 45 })
    expect(getDocSize('4x6')).toMatchObject({ widthMm: 40, heightMm: 60 })
    expect(getDocSize('2x2in').widthMm).toBeCloseTo(50.8)
  })

  it('неизвестный размер откатывается к 3,5×4,5', () => {
    expect(getDocSize('nope' as never).id).toBe('35x45')
  })
})

describe('мм → пиксели', () => {
  it('35×45 мм при 300 DPI = 413×531 px', () => {
    expect(photoPixels(getDocSize('35x45'), 300)).toEqual({ width: 413, height: 531 })
  })

  it('A4 210×297 мм при 300 DPI', () => {
    expect(mmToPx(A4.widthMm, DOC_DPI)).toBe(2480)
    expect(mmToPx(A4.heightMm, DOC_DPI)).toBe(3508)
  })

  it('2×2 дюйма = 600×600 px', () => {
    expect(photoPixels(getDocSize('2x2in'))).toEqual({ width: 600, height: 600 })
  })

  it('миллиметры в пункты PDF', () => {
    expect(mmToPt(25.4)).toBeCloseTo(72)
    expect(mmToPt(A4.widthMm)).toBeCloseTo(595.28, 1)
    expect(mmToPt(A4.heightMm)).toBeCloseTo(841.89, 1)
  })
})

describe('planSheet', () => {
  const base = {
    widthMm: 35,
    heightMm: 45,
    marginMm: 10,
    gapMm: 5,
  }

  it('A4 вмещает 4 колонки и 5 строк при полях 10 и промежутке 5', () => {
    const plan = planSheet({ ...base, copies: 20 })
    expect(plan.pageWidthMm).toBe(210)
    expect(plan.pageHeightMm).toBe(297)
    expect(plan.columns).toBe(4)
    expect(plan.rows).toBe(5)
    expect(plan.perPage).toBe(20)
    expect(plan.pages).toBe(1)
    expect(plan.positions).toHaveLength(20)
  })

  it('первая копия стоит на поле, вторая — через промежуток', () => {
    const plan = planSheet({ ...base, copies: 2 })
    expect(plan.positions[0]).toEqual({ xMm: 10, yMm: 10, page: 0 })
    expect(plan.positions[1]).toEqual({ xMm: 50, yMm: 10, page: 0 })
  })

  it('пятая копия переносится на новую строку', () => {
    const plan = planSheet({ ...base, copies: 5 })
    expect(plan.positions[4]).toEqual({ xMm: 10, yMm: 60, page: 0 })
  })

  it('копии сверх листа уходят на следующие страницы', () => {
    const plan = planSheet({ ...base, copies: 25 })
    expect(plan.pages).toBe(2)
    expect(plan.positions).toHaveLength(25)
    expect(plan.positions[19].page).toBe(0)
    expect(plan.positions[20]).toEqual({ xMm: 10, yMm: 10, page: 1 })
  })

  it('число копий не меньше одной', () => {
    expect(planSheet({ ...base, copies: 0 }).positions).toHaveLength(1)
  })

  it('поля уменьшают число колонок', () => {
    const plan = planSheet({ ...base, copies: 10, marginMm: 55 })
    expect(plan.columns).toBe(2)
    expect(plan.rows).toBe(3)
  })

  it('фото больше листа даёт пустой план', () => {
    const plan = planSheet({ ...base, widthMm: 300, heightMm: 400, copies: 3 })
    expect(plan.perPage).toBe(0)
    expect(plan.pages).toBe(0)
    expect(plan.positions).toEqual([])
  })
})
