const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

export type Thumbnail = {
  name: string
  label: string
  url: string
}

export function parseYoutubeId(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  if (ID_PATTERN.test(trimmed)) return trimmed

  let url: URL
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '')
  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0]
    return id && ID_PATTERN.test(id) ? id : null
  }

  if (host !== 'youtube.com' && !host.endsWith('.youtube.com')) return null

  const queryId = url.searchParams.get('v')
  if (queryId && ID_PATTERN.test(queryId)) return queryId

  const parts = url.pathname.split('/').filter(Boolean)
  if (parts.length >= 2 && ['shorts', 'embed', 'live', 'v'].includes(parts[0])) {
    return ID_PATTERN.test(parts[1]) ? parts[1] : null
  }
  return null
}

export function thumbnailUrls(id: string): Thumbnail[] {
  return [
    { name: 'maxresdefault', label: 'Максимум 1280×720', url: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` },
    { name: 'sddefault', label: 'SD 640×480', url: `https://i.ytimg.com/vi/${id}/sddefault.jpg` },
    { name: 'hqdefault', label: 'HQ 480×360', url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` },
    { name: 'mqdefault', label: 'MQ 320×180', url: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` },
  ]
}

export function watchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`
}
