import { useEffect, useRef, useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber } from '@/lib/format'
import { useStore } from '@/lib/storage'
import { countText } from '@/lib/text/stats'
import { notepadStore } from './store'
import { useSpeechInput } from './useSpeech'

export default function Notepad() {
  const stored = useStore(notepadStore)
  const [text, setText] = useState(stored)
  const mounted = useRef(false)
  const stats = countText(text)

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const timer = setTimeout(() => notepadStore.set(text), 400)
    return () => clearTimeout(timer)
  }, [text])

  const appendVoice = (chunk: string) => {
    setText((prev) => (prev && !/\s$/.test(prev) ? `${prev} ${chunk}` : prev + chunk))
  }
  const speech = useSpeechInput(appendVoice)
  const saved = stored === text
  const statItems: { label: string; value: number }[] = [
    { label: 'Символы', value: stats.chars },
    { label: 'Без пробелов', value: stats.charsNoSpaces },
    { label: 'Слова', value: stats.words },
    { label: 'Строки', value: stats.lines },
  ]

  return (
    <div className="max-w-3xl space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {speech.supported ? (
          <button
            type="button"
            onClick={speech.listening ? speech.stop : speech.start}
            className={
              speech.listening
                ? 'rounded border border-red-700 bg-red-700 px-3 py-1 text-sm text-white'
                : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
            }
          >
            {speech.listening ? 'Остановить диктовку' : 'Голосовой ввод'}
          </button>
        ) : (
          <span className="text-sm text-neutral-500">Голосовой ввод не поддерживается браузером.</span>
        )}
        <CopyButton text={text} />
        <button
          type="button"
          onClick={() => setText('')}
          disabled={!text}
          className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
        >
          Очистить
        </button>
        <span className="text-xs text-neutral-500">{saved ? 'Сохранено' : 'Сохраняем…'}</span>
      </div>

      {speech.error ? <p className="text-sm text-red-700">{speech.error}</p> : null}

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={14}
        placeholder="Пишите здесь. Текст сохранится в этом браузере."
        className="block w-full resize-y rounded border border-neutral-300 px-2 py-2"
      />

      <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {statItems.map((item) => (
          <div key={item.label} className="rounded border border-neutral-300 p-2">
            <dt className="text-xs text-neutral-600">{item.label}</dt>
            <dd className="font-semibold">{formatNumber(item.value, 0)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
