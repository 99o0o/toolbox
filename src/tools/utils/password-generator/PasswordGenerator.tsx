import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import NumberField from '@/components/NumberField'
import { formatNumber, parseNumber } from '@/lib/format'
import { generatePassword, passwordStrength } from '@/lib/utils/password'

const TOGGLES = [
  { key: 'lowercase', label: 'Строчные a–z' },
  { key: 'uppercase', label: 'Заглавные A–Z' },
  { key: 'digits', label: 'Цифры 0–9' },
  { key: 'symbols', label: 'Символы !@#$' },
] as const

const COLORS = ['text-red-700', 'text-amber-700', 'text-green-700', 'text-green-800']

export default function PasswordGenerator() {
  const [length, setLength] = useState('16')
  const [count, setCount] = useState('3')
  const [options, setOptions] = useState({
    lowercase: true,
    uppercase: true,
    digits: true,
    symbols: true,
    avoidSimilar: false,
  })
  const [results, setResults] = useState<string[]>([])
  const [error, setError] = useState('')

  const generate = () => {
    const lengthValue = parseNumber(length)
    if (!Number.isFinite(lengthValue)) {
      setError('Укажите длину пароля')
      return
    }
    const countValue = parseNumber(count)
    const total = Number.isFinite(countValue) ? Math.min(10, Math.max(1, Math.trunc(countValue))) : 1
    try {
      setResults(
        Array.from({ length: total }, () => generatePassword({ ...options, length: lengthValue })),
      )
      setError('')
    } catch (err) {
      setResults([])
      setError(err instanceof Error ? err.message : 'Не удалось создать пароль')
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Длина, символов" value={length} onChange={setLength} min={8} max={64} />
        <NumberField label="Сколько паролей" value={count} onChange={setCount} min={1} max={10} />
      </div>

      <div className="grid gap-2 text-sm sm:grid-cols-2">
        {TOGGLES.map((item) => (
          <label key={item.key} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={options[item.key]}
              onChange={(event) =>
                setOptions((prev) => ({ ...prev, [item.key]: event.target.checked }))
              }
            />
            {item.label}
          </label>
        ))}
        <label className="flex items-center gap-2 sm:col-span-2">
          <input
            type="checkbox"
            checked={options.avoidSimilar}
            onChange={(event) =>
              setOptions((prev) => ({ ...prev, avoidSimilar: event.target.checked }))
            }
          />
          Исключить похожие символы il1Lo0O
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={generate}
          className="rounded bg-neutral-900 px-4 py-1.5 text-sm text-white hover:bg-neutral-700"
        >
          Сгенерировать
        </button>
        {results.length > 1 ? (
          <CopyButton text={results.join('\n')} label="Скопировать все" />
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {results.length ? (
        <ol className="space-y-2">
          {results.map((password, index) => {
            const strength = passwordStrength(password)
            return (
              <li key={`${password}-${index}`} className="rounded border border-neutral-300 p-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="text-sm break-all">{password}</code>
                  <CopyButton text={password} />
                </div>
                <p className={`mt-1 text-xs ${COLORS[strength.score]}`}>
                  {strength.label} · {formatNumber(password.length, 0)} симв.
                </p>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="text-sm text-neutral-500">Пароли появятся здесь и не сохранятся.</p>
      )}

      <p className="text-xs text-neutral-500">
        Используется криптостойкий генератор браузера. Пароли не записываются в localStorage
        и не отправляются на сервер.
      </p>
    </div>
  )
}
