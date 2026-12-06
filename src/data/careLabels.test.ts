import { describe, expect, it } from 'vitest'
import { CARE_CATEGORIES, CARE_LABELS } from './careLabels'

describe('careLabels', () => {
  it('содержит все шесть категорий ухода', () => {
    expect(CARE_CATEGORIES.map((category) => category.id)).toEqual([
      'wash',
      'bleach',
      'tumble',
      'natural',
      'iron',
      'dryclean',
    ])
  })

  it('у каждой категории есть значки и расшифровка', () => {
    for (const category of CARE_CATEGORIES) {
      const labels = CARE_LABELS.filter((label) => label.category === category.id)
      expect(labels.length).toBeGreaterThan(0)
    }
    for (const label of CARE_LABELS) {
      expect(label.title.length).toBeGreaterThan(0)
      expect(label.meaning.length).toBeGreaterThan(10)
    }
  })

  it('не повторяет идентификаторы', () => {
    const ids = CARE_LABELS.map((label) => label.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
