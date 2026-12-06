import { useState } from 'react'
import { MAGIC_BALL_ANSWERS } from '@/data/magicBall'
import { pickRandom } from '@/lib/utils/wheel'

export default function MagicBall() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [history, setHistory] = useState<string[]>([])

  const ask = () => {
    const next = pickRandom(MAGIC_BALL_ANSWERS)
    if (!next) return
    setAnswer(next)
    setHistory((prev) => [next, ...prev].slice(0, 8))
  }

  return (
    <div className="max-w-2xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Вопрос</span>
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') ask()
          }}
          placeholder="Стоит ли начинать ремонт в этом месяце?"
          className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
        />
      </label>

      <button
        type="button"
        onClick={ask}
        className="rounded bg-neutral-900 px-4 py-1.5 text-sm text-white hover:bg-neutral-700"
      >
        Спросить
      </button>

      <div className="flex flex-col items-center gap-3 rounded border border-neutral-300 p-4">
        <div className="flex h-36 w-36 items-center justify-center rounded-full bg-neutral-900 text-5xl font-bold text-white">
          8
        </div>
        <p className="text-center text-xl font-semibold break-words">{answer || 'Задайте вопрос'}</p>
        {question.trim() && answer ? (
          <p className="text-center text-xs text-neutral-500">Вопрос: {question.trim()}</p>
        ) : null}
      </div>

      {history.length > 1 ? (
        <div>
          <p className="mb-1 text-sm text-neutral-600">Последние ответы</p>
          <ul className="space-y-1 text-sm">
            {history.slice(1).map((item, index) => (
              <li key={`${item}-${index}`} className="rounded px-2 py-1 odd:bg-neutral-50">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="text-xs text-neutral-500">
        Это шутка, а не предсказание. Ответы выбираются случайно и никуда не отправляются.
      </p>
    </div>
  )
}
