import { useCallback, useEffect, useMemo, useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { convert, crossRate } from '@/lib/currency'
import { formatNumber, parseNumber } from '@/lib/format'
import { useStore } from '@/lib/storage'
import { loadRates, manualRates, type Rates } from '@/services/rates'

const FALLBACK_CODES = ['USD', 'EUR']

const SOURCE_LABEL: Record<Rates['source'], string> = {
  cbr: 'ЦБ',
  'er-api': 'open.er-api',
}

function rateLabel(code: string, rates: Rates | null): string {
  const name = rates?.names?.[code]
  return name ? `${code} — ${name}` : code
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('ru-RU')
}

export default function CurrencyConverter() {
  const [amountInput, setAmountInput] = useState('100')
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('RUB')
  const [mode, setMode] = useState<'cbr' | 'manual'>('cbr')
  const [rates, setRates] = useState<Rates | null>(null)
  const [cached, setCached] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'empty'>('loading')
  const [manualText, setManualText] = useState<Record<string, string>>({})
  const storedManual = useStore(manualRates)

  const load = useCallback(async (signal?: AbortSignal) => {
    setStatus('loading')
    const result = await loadRates(signal)
    if (signal?.aborted) return
    if (result) {
      setRates(result.rates)
      setCached(result.cached)
      setStatus('ready')
    } else {
      setRates(null)
      setCached(false)
      setStatus('empty')
      setMode('manual')
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  const manualValue = (code: string): string => {
    if (manualText[code] !== undefined) return manualText[code]
    const stored = storedManual[code]
    if (typeof stored === 'number' && Number.isFinite(stored)) return String(stored)
    const known = rates?.rubPerUnit[code]
    if (typeof known === 'number' && Number.isFinite(known)) return String(known)
    return code === 'RUB' ? '1' : ''
  }

  const editManual = (code: string, raw: string) => {
    setManualText((prev) => ({ ...prev, [code]: raw }))
    const value = parseNumber(raw)
    if (Number.isFinite(value) && value > 0) {
      manualRates.update((prev) => ({ ...prev, [code]: value }))
    }
  }

  const activeMap: Record<string, number> =
    mode === 'cbr'
      ? (rates?.rubPerUnit ?? { RUB: 1 })
      : {
          ...storedManual,
          RUB: 1,
          [from]: parseNumber(manualValue(from)),
          [to]: parseNumber(manualValue(to)),
        }

  const amount = parseNumber(amountInput)
  const result = convert(amount, from, to, activeMap)
  const forward = crossRate(from, to, activeMap)
  const backward = crossRate(to, from, activeMap)
  const resultText = Number.isFinite(result) ? `${formatNumber(result, 2)} ${to}` : '—'

  const codes = useMemo(() => {
    const set = new Set<string>(FALLBACK_CODES)
    if (rates) Object.keys(rates.rubPerUnit).forEach((code) => set.add(code))
    Object.keys(storedManual).forEach((code) => set.add(code))
    set.delete('RUB')
    return ['RUB', ...Array.from(set).sort((a, b) => a.localeCompare(b))]
  }, [rates, storedManual])

  const sourceLine =
    mode === 'manual'
      ? 'Ручной курс'
      : rates
        ? `Курс: ${cached ? 'кэш' : SOURCE_LABEL[rates.source]}, ${formatDate(rates.date)}`
        : null

  const showLoading = mode === 'cbr' && status === 'loading' && !rates

  return (
    <div className="max-w-xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={mode === 'cbr'}
          onClick={() => setMode('cbr')}
          className={
            mode === 'cbr'
              ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
              : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
          }
        >
          Курс ЦБ
        </button>
        <button
          type="button"
          aria-pressed={mode === 'manual'}
          onClick={() => setMode('manual')}
          className={
            mode === 'manual'
              ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
              : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
          }
        >
          Вручную
        </button>
        {mode === 'cbr' ? (
          <button
            type="button"
            onClick={() => void load()}
            disabled={status === 'loading'}
            className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 disabled:opacity-50"
          >
            Обновить
          </button>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">
          Сумма
          <input
            inputMode="decimal"
            value={amountInput}
            onChange={(event) => setAmountInput(event.target.value)}
            placeholder="0"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          Из
          <select
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className="mt-1 block w-full rounded border border-neutral-300 bg-white px-2 py-1"
          >
            {codes.map((code) => (
              <option key={code} value={code}>
                {rateLabel(code, rates)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          В
          <select
            value={to}
            onChange={(event) => setTo(event.target.value)}
            className="mt-1 block w-full rounded border border-neutral-300 bg-white px-2 py-1"
          >
            {codes.map((code) => (
              <option key={code} value={code}>
                {rateLabel(code, rates)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="button"
        onClick={() => {
          setFrom(to)
          setTo(from)
        }}
        className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100"
      >
        ⇄ Поменять валюты
      </button>

      {mode === 'manual' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            1 {from} = __ ₽
            <input
              inputMode="decimal"
              value={manualValue(from)}
              onChange={(event) => editManual(from, event.target.value)}
              placeholder="0"
              className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
            />
          </label>
          <label className="block text-sm">
            1 {to} = __ ₽
            <input
              inputMode="decimal"
              value={manualValue(to)}
              onChange={(event) => editManual(to, event.target.value)}
              placeholder="0"
              className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
            />
          </label>
        </div>
      ) : null}

      {status === 'empty' ? (
        <p className="text-sm text-amber-700">Нет сети — введите курс вручную</p>
      ) : null}

      <div aria-live="polite" className="rounded border border-neutral-300 p-3">
        {showLoading ? (
          <p className="text-sm text-neutral-600">Загружаем курс…</p>
        ) : (
          <>
            <div className="text-sm text-neutral-600">Результат</div>
            <div className="mt-1 text-2xl font-semibold break-all">{resultText}</div>
            <div className="mt-2 space-y-1 text-sm text-neutral-600 break-words">
              <div>
                1 {from} = {formatNumber(forward, 4)} {to}
              </div>
              <div>
                1 {to} = {formatNumber(backward, 4)} {from}
              </div>
            </div>
            {sourceLine ? (
              <p className="mt-2 text-xs text-neutral-500">{sourceLine}</p>
            ) : null}
            {Number.isFinite(result) ? (
              <div className="mt-2">
                <CopyButton text={resultText} label="Копировать результат" />
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
