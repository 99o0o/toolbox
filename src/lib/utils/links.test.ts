import { describe, expect, it } from 'vitest'
import { cleanUrl } from './links'

describe('cleanUrl', () => {
  it('убирает utm-метки и клик-идентификаторы', () => {
    const result = cleanUrl(
      'https://example.com/page?utm_source=news&utm_medium=email&id=5&fbclid=abc&si=xyz',
    )
    expect(result.url).toBe('https://example.com/page?id=5')
    expect(result.removed).toEqual(['utm_source', 'utm_medium', 'fbclid', 'si'])
    expect(result.changed).toBe(true)
  })

  it('сохраняет полезные параметры', () => {
    const result = cleanUrl('https://example.com/search?q=hello&page=2')
    expect(result.url).toBe('https://example.com/search?q=hello&page=2')
    expect(result.removed).toEqual([])
    expect(result.changed).toBe(false)
  })

  it('распаковывает редирект Google', () => {
    const result = cleanUrl(
      'https://www.google.com/url?q=https%3A%2F%2Fexample.com%2Fpage%3Futm_source%3Dx%26id%3D7&sa=D',
    )
    expect(result.url).toBe('https://example.com/page?id=7')
    expect(result.removed).toContain('utm_source')
  })

  it('распаковывает редирект Facebook', () => {
    const result = cleanUrl('https://l.facebook.com/l.php?u=https%3A%2F%2Fexample.com%2F%3Fgclid%3D1')
    expect(result.url).toBe('https://example.com/')
  })

  it('добавляет схему и терпит мусор', () => {
    expect(cleanUrl('example.com/?utm_source=x').url).toBe('https://example.com/')
    expect(cleanUrl('').url).toBe('')
    expect(cleanUrl('не ссылка').url).toBe('не ссылка')
  })
})
