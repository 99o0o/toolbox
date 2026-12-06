import { describe, expect, it } from 'vitest'
import { parseYoutubeId, thumbnailUrls, watchUrl } from './youtube'

const ID = 'dQw4w9WgXcQ'

describe('parseYoutubeId', () => {
  it('разбирает все основные формы ссылок', () => {
    expect(parseYoutubeId(`https://www.youtube.com/watch?v=${ID}`)).toBe(ID)
    expect(parseYoutubeId(`https://youtu.be/${ID}?t=10`)).toBe(ID)
    expect(parseYoutubeId(`https://www.youtube.com/shorts/${ID}`)).toBe(ID)
    expect(parseYoutubeId(`https://www.youtube.com/embed/${ID}`)).toBe(ID)
    expect(parseYoutubeId(`https://www.youtube.com/live/${ID}`)).toBe(ID)
    expect(parseYoutubeId(`youtube.com/watch?v=${ID}`)).toBe(ID)
    expect(parseYoutubeId(ID)).toBe(ID)
  })

  it('не принимает мусор', () => {
    expect(parseYoutubeId('')).toBeNull()
    expect(parseYoutubeId('https://example.com/watch?v=abc')).toBeNull()
    expect(parseYoutubeId('https://youtube.com/watch?v=short')).toBeNull()
  })
})

describe('thumbnailUrls и watchUrl', () => {
  it('строит четыре размера и ссылку на видео', () => {
    expect(thumbnailUrls(ID)).toHaveLength(4)
    expect(thumbnailUrls(ID)[0].url).toContain('maxresdefault')
    expect(watchUrl(ID)).toBe(`https://www.youtube.com/watch?v=${ID}`)
  })
})
