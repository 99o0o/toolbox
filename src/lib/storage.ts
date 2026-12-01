import { useSyncExternalStore } from 'react'

const PREFIX = 'toolbox:'

type Migration = (data: unknown) => unknown

export type StoreConfig<T> = {
  key: string
  version: number
  fallback: T
  /** migrations[n] переводит данные версии n в версию n + 1 */
  migrations?: Record<number, Migration>
}

export type Store<T> = {
  key: string
  get: () => T
  set: (value: T) => void
  update: (updater: (prev: T) => T) => T
  reset: () => void
  subscribe: (listener: () => void) => () => void
}

type Envelope = { v: number; data: unknown }

function isEnvelope(value: unknown): value is Envelope {
  return (
    typeof value === 'object' &&
    value !== null &&
    'v' in value &&
    typeof (value as Envelope).v === 'number' &&
    'data' in value
  )
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

function writeRaw(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(PREFIX + key)
    else window.localStorage.setItem(PREFIX + key, value)
  } catch {
    // приватный режим или переполнение — данные просто не сохранятся
  }
}

export function createStore<T>(config: StoreConfig<T>): Store<T> {
  const listeners = new Set<() => void>()
  let cache: T | null = null

  const migrate = (from: number, data: unknown): T => {
    let version = from
    let value = data
    while (version < config.version) {
      const step = config.migrations?.[version]
      if (!step) return config.fallback
      value = step(value)
      version += 1
    }
    return value as T
  }

  const load = (): T => {
    const raw = readRaw(config.key)
    if (raw === null) return config.fallback
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      return config.fallback
    }
    if (!isEnvelope(parsed)) return migrate(0, parsed)
    if (parsed.v > config.version) return config.fallback
    return migrate(parsed.v, parsed.data)
  }

  const get = (): T => {
    if (cache === null) cache = load()
    return cache
  }

  const notify = () => {
    for (const listener of listeners) listener()
  }

  const set = (value: T) => {
    cache = value
    writeRaw(config.key, JSON.stringify({ v: config.version, data: value }))
    notify()
  }

  const update = (updater: (prev: T) => T): T => {
    const next = updater(get())
    set(next)
    return next
  }

  const reset = () => {
    cache = config.fallback
    writeRaw(config.key, null)
    notify()
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  return { key: config.key, get, set, update, reset, subscribe }
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get)
}

export const RECENT_LIMIT = 5

export const recentTools = createStore<string[]>({
  key: 'recent-tools',
  version: 1,
  fallback: [],
})

export const favoriteTools = createStore<string[]>({
  key: 'favorite-tools',
  version: 1,
  fallback: [],
})

export function pushRecentTool(id: string): void {
  recentTools.update((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, RECENT_LIMIT))
}

export function toggleFavoriteTool(id: string): void {
  favoriteTools.update((prev) =>
    prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
  )
}
