import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber, parseNumber } from '@/lib/format'
import {
  dateToUnix,
  fromBase64,
  sha256Hex,
  toBase64,
  unixToDate,
  uuidV4,
} from '@/lib/utils/encoding'

const DATE_FORMAT = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'full',
  timeStyle: 'medium',
})

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function nowLocalInput(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export function Base64Panel() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const run = () => {
    if (!input) {
      setError('Введите текст')
      return
    }
    try {
      setOutput(mode === 'encode' ? toBase64(input) : fromBase64(input))
      setError('')
    } catch {
      setOutput('')
      setError('Не удалось декодировать: проверьте строку Base64')
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={mode}
          onChange={(event) => setMode(event.target.value as 'encode' | 'decode')}
          className="rounded border border-neutral-300 px-2 py-1 text-sm"
        >
          <option value="encode">Текст → Base64</option>
          <option value="decode">Base64 → текст</option>
        </select>
        <button
          type="button"
          onClick={run}
          className="rounded bg-neutral-900 px-3 py-1 text-sm text-white hover:bg-neutral-700"
        >
          Преобразовать
        </button>
        {output ? (
          <button
            type="button"
            onClick={() => {
              setInput(output)
              setMode(mode === 'encode' ? 'decode' : 'encode')
              setOutput('')
            }}
            className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100"
          >
            Результат → вход
          </button>
        ) : null}
      </div>
      <label className="block text-sm">
        <span className="text-neutral-600">Вход</span>
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={5}
          className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2 font-mono text-sm"
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-neutral-600">Результат</span>
          {output ? <CopyButton text={output} /> : null}
        </div>
        <textarea
          value={output}
          readOnly
          rows={5}
          className="mt-1 block w-full resize-y rounded border border-neutral-300 bg-neutral-50 px-2 py-2 font-mono text-sm"
        />
      </div>
      <p className="text-xs text-neutral-500">Кодировка UTF-8: кириллица и эмодзи не ломаются.</p>
    </div>
  )
}

export function Sha256Panel() {
  const [input, setInput] = useState('')
  const [hash, setHash] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setBusy(true)
    try {
      setHash(await sha256Hex(input))
      setError('')
    } catch {
      setError('Не удалось посчитать хеш')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm">
        <span className="text-neutral-600">Текст</span>
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={5}
          className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2 text-sm"
        />
      </label>
      <button
        type="button"
        onClick={() => void run()}
        disabled={busy}
        className="rounded bg-neutral-900 px-3 py-1 text-sm text-white hover:bg-neutral-700 disabled:opacity-40"
      >
        {busy ? 'Считаем…' : 'Посчитать SHA-256'}
      </button>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {hash ? (
        <div className="rounded border border-neutral-300 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-neutral-500">SHA-256, hex</span>
            <CopyButton text={hash} />
          </div>
          <p className="mt-1 font-mono text-sm break-all">{hash}</p>
        </div>
      ) : null}
      <p className="text-xs text-neutral-500">Считается через Web Crypto, данные не покидают браузер.</p>
    </div>
  )
}

export function UuidPanel() {
  const [list, setList] = useState<string[]>(() => Array.from({ length: 5 }, () => uuidV4()))

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setList(Array.from({ length: 5 }, () => uuidV4()))}
          className="rounded bg-neutral-900 px-3 py-1 text-sm text-white hover:bg-neutral-700"
        >
          Ещё 5
        </button>
        <CopyButton text={list.join('\n')} label="Скопировать все" />
      </div>
      <ol className="space-y-2">
        {list.map((uuid, index) => (
          <li
            key={`${uuid}-${index}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded border border-neutral-300 p-2"
          >
            <code className="text-sm break-all">{uuid}</code>
            <CopyButton text={uuid} />
          </li>
        ))}
      </ol>
      <p className="text-xs text-neutral-500">UUID v4: случайный, версия и вариант выставлены по стандарту.</p>
    </div>
  )
}

export function UnixPanel() {
  const [timestamp, setTimestamp] = useState(() => String(Math.floor(Date.now() / 1000)))
  const [unit, setUnit] = useState<'s' | 'ms'>('s')
  const [dateInput, setDateInput] = useState(nowLocalInput())

  const value = parseNumber(timestamp)
  const date = Number.isFinite(value) ? unixToDate(value, unit) : null
  const dateValid = Boolean(date && !Number.isNaN(date.getTime()))
  const reverse = dateInput ? new Date(dateInput) : null
  const reverseValid = Boolean(reverse && !Number.isNaN(reverse.getTime()))

  const setNow = () => {
    const now = Date.now()
    setTimestamp(String(unit === 's' ? Math.floor(now / 1000) : now))
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="block text-sm">
          <span className="text-neutral-600">Unix-время</span>
          <input
            value={timestamp}
            onChange={(event) => setTimestamp(event.target.value)}
            inputMode="numeric"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Единицы</span>
          <select
            value={unit}
            onChange={(event) => setUnit(event.target.value as 's' | 'ms')}
            className="mt-1 block rounded border border-neutral-300 px-2 py-1 text-sm"
          >
            <option value="s">секунды</option>
            <option value="ms">миллисекунды</option>
          </select>
        </label>
        <button
          type="button"
          onClick={setNow}
          className="mt-6 rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100"
        >
          Сейчас
        </button>
      </div>

      <div className="rounded border border-neutral-300 p-3">
        <p className="text-xs text-neutral-500">Дата</p>
        <p className="mt-1 text-sm font-medium">
          {dateValid && date ? DATE_FORMAT.format(date) : '—'}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-neutral-600">Дата и время</span>
          <input
            type="datetime-local"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <div className="text-sm">
          <p className="text-neutral-600">Unix-время</p>
          {reverseValid && reverse ? (
            <p className="mt-1 font-mono text-sm break-all">
              {formatNumber(dateToUnix(reverse, 's'), 0)} с
              <br />
              {formatNumber(dateToUnix(reverse, 'ms'), 0)} мс
            </p>
          ) : (
            <p className="mt-1 text-neutral-500">—</p>
          )}
        </div>
      </div>

      <p className="text-xs text-neutral-500">
        Unix-время считается от 1 января 1970 года UTC. Секунды удобны для API, миллисекунды —
        для JavaScript.
      </p>
    </div>
  )
}
