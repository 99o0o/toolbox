const TRACKING_EXACT = new Set([
  'fbclid',
  'gclid',
  'yclid',
  'si',
  'igshid',
  'mkt_tok',
  '_openstat',
  'twclid',
  'ttclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'dclid',
  '_ga',
  '_gl',
  'mc_cid',
  'mc_eid',
  'ref_src',
  'ref_url',
  'spm',
])

const TRACKING_PREFIXES = ['utm_']

export type CleanResult = {
  url: string
  removed: string[]
  changed: boolean
}

function withScheme(input: string): string {
  return /^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`
}

function isTracking(key: string): boolean {
  const lower = key.toLowerCase()
  return TRACKING_EXACT.has(lower) || TRACKING_PREFIXES.some((prefix) => lower.startsWith(prefix))
}

function unwrap(url: URL): URL | null {
  const host = url.hostname.replace(/^www\./, '')
  let target: string | null = null
  if ((host === 'google.com' || host.endsWith('.google.com')) && url.pathname === '/url') {
    target = url.searchParams.get('q') ?? url.searchParams.get('url')
  } else if (host === 'l.facebook.com' && url.pathname === '/l.php') {
    target = url.searchParams.get('u')
  } else if (host === 'away.vk.com' && url.pathname === '/away.php') {
    target = url.searchParams.get('to')
  }
  if (!target) return null
  try {
    return new URL(target)
  } catch {
    return null
  }
}

export function cleanUrl(input: string): CleanResult {
  const trimmed = input.trim()
  if (!trimmed) return { url: '', removed: [], changed: false }

  let parsed: URL
  try {
    parsed = new URL(withScheme(trimmed))
  } catch {
    return { url: trimmed, removed: [], changed: false }
  }

  let unwrapped = false
  for (let step = 0; step < 3; step += 1) {
    const next = unwrap(parsed)
    if (!next) break
    parsed = next
    unwrapped = true
  }

  const removed: string[] = []
  for (const key of [...parsed.searchParams.keys()]) {
    if (isTracking(key)) {
      parsed.searchParams.delete(key)
      removed.push(key)
    }
  }

  return {
    url: parsed.toString(),
    removed,
    changed: unwrapped || removed.length > 0,
  }
}
