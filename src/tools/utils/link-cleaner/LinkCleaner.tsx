import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { cleanUrl } from '@/lib/utils/links'

const EXAMPLE =
  'https://example.com/article?utm_source=newsletter&utm_medium=email&id=42&fbclid=abc123&si=xyz'

export default function LinkCleaner() {
  const [input, setInput] = useState('')
  const result = cleanUrl(input)
  const hasInput = input.trim() !== ''

  return (
    <div className="max-w-3xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Ссылка</span>
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={3}
          placeholder="Вставьте ссылку с utm-метками"
          className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2 break-all"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setInput(EXAMPLE)}
          className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100"
        >
          Пример
        </button>
        <button
          type="button"
          onClick={() => setInput('')}
          disabled={!input}
          className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 disabled:opacity-40"
        >
          Очистить
        </button>
        {hasInput ? <CopyButton text={result.url} label="Скопировать чистую" /> : null}
      </div>

      <div className="rounded border border-neutral-300 p-3">
        <p className="text-xs text-neutral-500">Чистая ссылка</p>
        <p className="mt-1 text-sm break-all">{hasInput ? result.url : '—'}</p>
        {hasInput && result.changed ? (
          <p className="mt-2 text-sm text-green-700">
            Убрано параметров: {result.removed.length}
            {result.removed.length ? ` (${result.removed.join(', ')})` : ''}
          </p>
        ) : null}
        {hasInput && !result.changed ? (
          <p className="mt-2 text-sm text-neutral-600">Лишних меток не найдено.</p>
        ) : null}
      </div>

      <p className="text-xs text-neutral-500">
        Удаляются utm-метки, fbclid, gclid, yclid, si, igshid, mkt_tok, twclid, ttclid и похожие.
        Редиректы Google, Facebook и VK распаковываются в исходную ссылку.
      </p>
    </div>
  )
}
