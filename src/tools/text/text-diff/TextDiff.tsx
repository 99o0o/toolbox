import { useState } from 'react'
import { formatNumber } from '@/lib/format'
import {
  DIFF_WORD_LIMIT,
  diffWords,
  tokenizeWords,
  type DiffPart,
} from '@/lib/text/diff'

const PART_CLASS: Record<DiffPart['type'], string> = {
  same: '',
  remove: 'rounded bg-red-100 text-red-800 line-through decoration-red-400',
  add: 'rounded bg-emerald-100 text-emerald-800',
}

export default function TextDiff() {
  const [before, setBefore] = useState('')
  const [after, setAfter] = useState('')

  const beforeWords = tokenizeWords(before).length
  const afterWords = tokenizeWords(after).length
  const tooLong = beforeWords > DIFF_WORD_LIMIT || afterWords > DIFF_WORD_LIMIT
  const parts = tooLong || (!before.trim() && !after.trim()) ? [] : diffWords(before, after)

  return (
    <div className="max-w-5xl space-y-4">
      <div className="grid gap-3 lg:grid-cols-2">
        <label className="block min-w-0 text-sm">
          <span className="text-neutral-600">Было</span>
          <textarea
            value={before}
            onChange={(event) => setBefore(event.target.value)}
            rows={10}
            placeholder="Старый текст"
            className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2"
          />
        </label>
        <label className="block min-w-0 text-sm">
          <span className="text-neutral-600">Стало</span>
          <textarea
            value={after}
            onChange={(event) => setAfter(event.target.value)}
            rows={10}
            placeholder="Новый текст"
            className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
        <span>Сравнение по словам, переносы строк не учитываются.</span>
        <span>
          {formatNumber(beforeWords, 0)} / {formatNumber(afterWords, 0)} слов
        </span>
      </div>

      {tooLong ? (
        <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Слишком длинный текст: не больше {formatNumber(DIFF_WORD_LIMIT, 0)} слов с каждой стороны.
        </p>
      ) : (
        <div aria-live="polite" className="rounded border border-neutral-300 p-3">
          <div className="mb-2 flex flex-wrap gap-3 text-xs">
            <span className="rounded bg-red-100 px-1 text-red-800">удалено</span>
            <span className="rounded bg-emerald-100 px-1 text-emerald-800">добавлено</span>
          </div>
          {parts.length ? (
            <p className="text-sm leading-6 whitespace-pre-wrap break-words">
              {parts.map((part, index) => (
                <span key={index} className={PART_CLASS[part.type]}>
                  {part.text}
                  {index < parts.length - 1 ? ' ' : ''}
                </span>
              ))}
            </p>
          ) : (
            <p className="text-sm text-neutral-500">Вставьте два текста, чтобы увидеть разницу.</p>
          )}
        </div>
      )}
    </div>
  )
}
