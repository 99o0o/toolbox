import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatMoney, parseNumber } from '@/lib/format'
import { rublesInWords } from '@/lib/text/numToWords'

export default function NumberToWords() {
  const [input, setInput] = useState('')

  const value = parseNumber(input)
  const words = Number.isFinite(value) ? rublesInWords(value) : ''
  const valid = words !== ''

  return (
    <div className="max-w-xl space-y-4">
      <label className="block text-sm">
        Сумма в рублях
        <input
          inputMode="decimal"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Например, 1234567,89"
          className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
        />
      </label>

      <div aria-live="polite" className="rounded border border-neutral-300 p-3">
        <div className="text-sm text-neutral-600">Прописью</div>
        {valid ? (
          <>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-lg font-semibold break-words">{words}</span>
              <CopyButton text={words} />
            </div>
            <div className="mt-1 text-sm text-neutral-500">{formatMoney(value)}</div>
          </>
        ) : (
          <p className="mt-1 text-sm text-neutral-500">
            {input.trim() ? 'Введите корректное число.' : 'Введите число, например 1000 или 1234567,89.'}
          </p>
        )}
      </div>

      <p className="text-xs text-neutral-500">
        Поддерживаются тысячи, миллионы, миллиарды и триллионы. Копейки округляются до двух знаков.
      </p>
    </div>
  )
}
