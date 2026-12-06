import { useState, type FormEvent } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber } from '@/lib/format'
import { evaluateExpression, type AngleMode } from '@/lib/calc/expression'

const KEYS = ['7', '8', '9', '÷', 'C', '4', '5', '6', '×', '⌫', '1', '2', '3', '-', '(', '0', '.', 'π', '+', ')']
const FUNCTIONS = ['sin(', 'cos(', 'tan(', 'ln(', 'log(', 'sqrt(', '^', '!', 'e']
const KEY_CLASS =
  'rounded border border-neutral-300 px-2 py-2 text-sm hover:bg-neutral-100 active:bg-neutral-200'

type HistoryItem = { expression: string; value: number }

export default function ScientificCalculator() {
  const [expression, setExpression] = useState('')
  const [angle, setAngle] = useState<AngleMode>('deg')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [history, setHistory] = useState<HistoryItem[]>([])

  const press = (key: string) => {
    if (key === 'C') {
      setExpression('')
      setResult('')
      setError('')
      return
    }
    if (key === '⌫') {
      setExpression((prev) => prev.slice(0, -1))
      return
    }
    setExpression((prev) => prev + key)
  }

  const calculate = (event?: FormEvent) => {
    event?.preventDefault()
    if (!expression.trim()) {
      setError('Введите выражение')
      return
    }
    try {
      const value = evaluateExpression(expression, angle)
      const text = formatNumber(value, 10)
      setResult(text)
      setError('')
      setHistory((prev) =>
        [{ expression, value }, ...prev.filter((item) => item.expression !== expression)].slice(0, 6),
      )
    } catch (err) {
      setResult('')
      setError(err instanceof Error ? err.message : 'Не удалось посчитать')
    }
  }

  return (
    <div className="max-w-xl space-y-4">
      <form onSubmit={calculate} className="space-y-2">
        <input
          value={expression}
          onChange={(event) => setExpression(event.target.value)}
          placeholder="Например, 2+2*2 или sin(30)"
          aria-label="Выражение"
          autoComplete="off"
          className="block w-full rounded border border-neutral-300 px-3 py-2 font-mono text-base"
        />
        <div className="flex flex-wrap items-center gap-2">
          {(['deg', 'rad'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAngle(mode)}
              aria-pressed={angle === mode}
              className={
                angle === mode
                  ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
                  : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
              }
            >
              {mode.toUpperCase()}
            </button>
          ))}
          <button
            type="submit"
            className="rounded bg-neutral-900 px-4 py-1 text-sm text-white hover:bg-neutral-700"
          >
            Посчитать
          </button>
        </div>
      </form>

      <div className="rounded border border-neutral-300 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-neutral-600">Результат</span>
          {result ? <CopyButton text={result} /> : null}
        </div>
        <p className="mt-1 text-2xl font-semibold break-all">{result || '—'}</p>
        {error ? (
          <p role="alert" className="mt-1 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {KEYS.map((key) => (
          <button key={key} type="button" onClick={() => press(key)} className={KEY_CLASS}>
            {key}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
        {FUNCTIONS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => press(key)}
            className={`${KEY_CLASS} font-mono`}
          >
            {key.replace('(', '')}
          </button>
        ))}
      </div>

      {history.length ? (
        <div>
          <p className="mb-1 text-sm text-neutral-600">История</p>
          <ul className="space-y-1">
            {history.map((item) => (
              <li key={item.expression}>
                <button
                  type="button"
                  onClick={() => setExpression(item.expression)}
                  className="w-full rounded px-2 py-1 text-left font-mono text-sm break-all hover:bg-neutral-100"
                >
                  {item.expression} = {formatNumber(item.value, 10)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
