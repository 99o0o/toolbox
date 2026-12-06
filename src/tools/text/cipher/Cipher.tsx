import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber, parseNumber } from '@/lib/format'
import { atbash, caesar, vigenere } from '@/lib/text/cipher'
import { decodeMorse, encodeMorse, type MorseAlphabet } from '@/lib/text/morse'
import { decryptText, encryptText } from '@/lib/text/aes'

type Mode = 'caesar' | 'vigenere' | 'atbash' | 'morse' | 'aes'
type Direction = 'encrypt' | 'decrypt'

const MODES: { id: Mode; label: string }[] = [
  { id: 'caesar', label: 'Цезарь' },
  { id: 'vigenere', label: 'Виженер' },
  { id: 'atbash', label: 'Атбаш' },
  { id: 'morse', label: 'Морзе' },
  { id: 'aes', label: 'AES-GCM' },
]

const ALPHABETS: { id: MorseAlphabet; label: string }[] = [
  { id: 'ru', label: 'Русский' },
  { id: 'lat', label: 'Латинский' },
]

const INPUT = 'mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2'

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Не удалось выполнить операцию'
}

export default function Cipher() {
  const [mode, setMode] = useState<Mode>('caesar')
  const [text, setText] = useState('')
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [shiftInput, setShiftInput] = useState('3')
  const [key, setKey] = useState('')
  const [alphabet, setAlphabet] = useState<MorseAlphabet>('ru')
  const [password, setPassword] = useState('')
  const [aesOutput, setAesOutput] = useState('')
  const [aesError, setAesError] = useState('')
  const [busy, setBusy] = useState(false)

  const shift = parseNumber(shiftInput)
  const safeShift = Number.isFinite(shift) ? shift : 0

  let output = ''
  let error = ''

  try {
    if (mode === 'caesar') {
      output = caesar(text, direction === 'encrypt' ? safeShift : -safeShift)
    } else if (mode === 'vigenere') {
      output = vigenere(text, key, direction === 'decrypt')
    } else if (mode === 'atbash') {
      output = atbash(text)
    } else if (mode === 'morse') {
      output =
        direction === 'encrypt'
          ? encodeMorse(text, alphabet)
          : decodeMorse(text, alphabet)
    }
  } catch (caught) {
    error = errorMessage(caught)
  }

  if (mode === 'aes') {
    output = aesOutput
    error = aesError
  }

  const runAes = async (action: Direction) => {
    setAesError('')
    setAesOutput('')
    if (!text.trim()) {
      setAesError('Введите текст')
      return
    }
    if (!password) {
      setAesError('Введите пароль')
      return
    }
    setBusy(true)
    try {
      const result =
        action === 'encrypt'
          ? await encryptText(text, password)
          : await decryptText(text.trim(), password)
      setAesOutput(result)
    } catch (caught) {
      setAesError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  const directionLabel =
    mode === 'morse'
      ? direction === 'encrypt'
        ? 'Кодировать'
        : 'Декодировать'
      : direction === 'encrypt'
        ? 'Зашифровать'
        : 'Расшифровать'

  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Шифр">
        {MODES.map((item) => {
          const active = mode === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(item.id)}
              className={
                active
                  ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
                  : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
              }
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {mode === 'caesar' ? (
        <label className="block max-w-xs text-sm">
          <span className="text-neutral-600">Сдвиг: {formatNumber(safeShift, 0)}</span>
          <input
            inputMode="numeric"
            value={shiftInput}
            onChange={(event) => setShiftInput(event.target.value)}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
      ) : null}

      {mode === 'vigenere' ? (
        <label className="block max-w-sm text-sm">
          <span className="text-neutral-600">Ключ</span>
          <input
            value={key}
            onChange={(event) => setKey(event.target.value)}
            placeholder="например, ключ"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
      ) : null}

      {mode === 'morse' ? (
        <label className="block max-w-xs text-sm">
          <span className="text-neutral-600">Алфавит</span>
          <select
            value={alphabet}
            onChange={(event) => setAlphabet(event.target.value as MorseAlphabet)}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          >
            {ALPHABETS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {mode !== 'atbash' && mode !== 'aes' ? (
        <button
          type="button"
          onClick={() =>
            setDirection((prev) => (prev === 'encrypt' ? 'decrypt' : 'encrypt'))
          }
          className="rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white"
        >
          {directionLabel}
        </button>
      ) : null}

      {mode === 'aes' ? (
        <div className="space-y-2">
          <label className="block max-w-sm text-sm">
            <span className="text-neutral-600">Пароль (не сохраняется)</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="off"
              className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => runAes('encrypt')}
              disabled={busy}
              className="rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white disabled:opacity-40"
            >
              Зашифровать
            </button>
            <button
              type="button"
              onClick={() => runAes('decrypt')}
              disabled={busy}
              className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 disabled:opacity-40"
            >
              Расшифровать
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 lg:grid-cols-2">
        <label className="block min-w-0 text-sm">
          <span className="text-neutral-600">Исходный текст</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            placeholder={
              mode === 'morse'
                ? direction === 'encrypt'
                  ? 'Привет мир'
                  : '.--. .-. .. .-- . - / -- .. .-.'
                : mode === 'aes'
                  ? 'Текст или base64-строка'
                  : 'Введите текст'
            }
            className={INPUT}
          />
        </label>

        <label className="block min-w-0 text-sm">
          <span className="text-neutral-600">Результат</span>
          <textarea
            value={output}
            readOnly
            rows={8}
            placeholder="Здесь появится результат"
            className={`${INPUT} bg-neutral-50`}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <CopyButton text={output} />
        <button
          type="button"
          onClick={() => {
            setText('')
            setAesOutput('')
            setAesError('')
          }}
          disabled={!text}
          className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
        >
          Очистить
        </button>
        {mode === 'morse' && direction === 'decrypt' && output.includes('?') ? (
          <span className="text-xs text-amber-700">Часть кода не распознана и помечена «?».</span>
        ) : null}
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <p className="text-xs text-neutral-500">
        {mode === 'aes'
          ? 'AES-256-GCM, ключ выводится из пароля через PBKDF2 (100 000 итераций). Пароль нигде не сохраняется; без него расшифровать нельзя.'
          : 'Цезарь, Виженер и Атбаш — учебные шифры, не заменяют настоящее шифрование. Для секретов используйте режим AES-GCM.'}
      </p>
    </div>
  )
}
