import { createStore } from '@/lib/storage'

export type Rates = {
  date: string
  source: 'cbr' | 'er-api'
  rubPerUnit: Record<string, number>
  /** Человекочитаемые названия валют, если источник их отдал (ЦБ отдаёт). */
  names?: Record<string, string>
}

export type LoadedRates = { rates: Rates; cached: boolean }

const CBR_URL = 'https://www.cbr-xml-daily.ru/daily_json.js'
const ER_URL = 'https://open.er-api.com/v6/latest/USD'
const TIMEOUT_MS = 8000

export const ratesCache = createStore<Rates | null>({
  key: 'rates-cache',
  version: 1,
  fallback: null,
})

export const manualRates = createStore<Record<string, number>>({
  key: 'manual-rates',
  version: 1,
  fallback: {},
})

type CbrValute = { Nominal?: number; Value?: number; Name?: string }
type CbrResponse = { Date?: string; Valute?: Record<string, CbrValute> }
type ErResponse = { time_last_update_utc?: string; rates?: Record<string, number> }

function parseCbr(data: unknown): Rates {
  const response = data as CbrResponse
  const valute = response?.Valute
  if (!valute || typeof valute !== 'object' || Object.keys(valute).length === 0) {
    throw new Error('ЦБ не вернул курсы')
  }

  const rubPerUnit: Record<string, number> = { RUB: 1 }
  const names: Record<string, string> = {}
  for (const [code, item] of Object.entries(valute)) {
    if (!item || typeof item.Value !== 'number' || typeof item.Nominal !== 'number') continue
    if (!(item.Nominal > 0) || !Number.isFinite(item.Value)) continue
    rubPerUnit[code] = item.Value / item.Nominal
    if (item.Name) names[code] = item.Name
  }

  return {
    date: typeof response.Date === 'string' ? response.Date : new Date().toISOString(),
    source: 'cbr',
    rubPerUnit,
    names: Object.keys(names).length > 0 ? names : undefined,
  }
}

function parseErApi(data: unknown): Rates {
  const response = data as ErResponse
  const rates = response?.rates
  if (!rates || typeof rates.RUB !== 'number' || !(rates.RUB > 0)) {
    throw new Error('open.er-api не вернул курсы')
  }

  const rubPerUnit: Record<string, number> = { RUB: 1 }
  for (const [code, value] of Object.entries(rates)) {
    if (typeof value !== 'number' || !(value > 0) || !Number.isFinite(value)) continue
    rubPerUnit[code] = rates.RUB / value
  }

  return {
    date: response.time_last_update_utc ?? new Date().toISOString(),
    source: 'er-api',
    rubPerUnit,
  }
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

function withTimeout(external?: AbortSignal): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const abort = () => controller.abort()

  if (external) {
    if (external.aborted) controller.abort()
    else external.addEventListener('abort', abort, { once: true })
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer)
      external?.removeEventListener('abort', abort)
    },
  }
}

export async function fetchRates(signal?: AbortSignal): Promise<Rates> {
  const { signal: ownSignal, cleanup } = withTimeout(signal)
  try {
    const data = await fetchJson(CBR_URL, ownSignal)
    return parseCbr(data)
  } catch {
    const data = await fetchJson(ER_URL, ownSignal)
    return parseErApi(data)
  } finally {
    cleanup()
  }
}

export async function loadRates(signal?: AbortSignal): Promise<LoadedRates | null> {
  try {
    const rates = await fetchRates(signal)
    ratesCache.set(rates)
    return { rates, cached: false }
  } catch {
    const cached = ratesCache.get()
    return cached ? { rates: cached, cached: true } : null
  }
}
