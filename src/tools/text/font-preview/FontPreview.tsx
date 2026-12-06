import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatNumber } from '@/lib/format'

type Font = {
  id: string
  label: string
  css: string
}

const FONTS: Font[] = [
  { id: 'system', label: 'System UI', css: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
  { id: 'arial', label: 'Arial', css: 'Arial, Helvetica, sans-serif' },
  { id: 'verdana', label: 'Verdana', css: 'Verdana, Geneva, sans-serif' },
  { id: 'tahoma', label: 'Tahoma', css: 'Tahoma, Verdana, sans-serif' },
  { id: 'trebuchet', label: 'Trebuchet MS', css: '"Trebuchet MS", Helvetica, sans-serif' },
  { id: 'georgia', label: 'Georgia', css: 'Georgia, "Times New Roman", serif' },
  { id: 'times', label: 'Times New Roman', css: '"Times New Roman", Times, serif' },
  { id: 'palatino', label: 'Palatino Linotype', css: '"Palatino Linotype", "Book Antiqua", Palatino, serif' },
  { id: 'courier', label: 'Courier New', css: '"Courier New", Courier, monospace' },
  { id: 'mono', label: 'Monospace', css: 'ui-monospace, "Cascadia Mono", Consolas, monospace' },
  { id: 'impact', label: 'Impact', css: 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif' },
  { id: 'comic', label: 'Comic Sans MS', css: '"Comic Sans MS", "Comic Sans", cursive' },
]

const PAIRS: { title: string; heading: string; body: string }[] = [
  { title: 'Строгая', heading: 'georgia', body: 'arial' },
  { title: 'Деловая', heading: 'arial', body: 'verdana' },
  { title: 'Книжная', heading: 'times', body: 'georgia' },
  { title: 'Тёплая', heading: 'trebuchet', body: 'georgia' },
  { title: 'Техно', heading: 'impact', body: 'trebuchet' },
  { title: 'Код', heading: 'mono', body: 'mono' },
]

const WEIGHTS = [300, 400, 600, 700, 800]

const SAMPLE = 'Заголовок страницы\n\nЭто пример текста. Проверьте, как шрифт читается в абзаце: размер, насыщенность и межстрочный интервал меняются справа.'

function fontById(id: string): Font {
  return FONTS.find((font) => font.id === id) ?? FONTS[0]
}

export default function FontPreview() {
  const [text, setText] = useState(SAMPLE)
  const [headingId, setHeadingId] = useState('georgia')
  const [bodyId, setBodyId] = useState('arial')
  const [size, setSize] = useState(18)
  const [weight, setWeight] = useState(400)
  const [lineHeight, setLineHeight] = useState(1.5)

  const heading = fontById(headingId)
  const body = fontById(bodyId)
  const [headingText, ...bodyParts] = text.split('\n')
  const bodyText = bodyParts.join('\n').trim()

  return (
    <div className="max-w-5xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Текст для предпросмотра</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-neutral-600">Пары:</span>
        {PAIRS.map((pair) => (
          <button
            key={pair.title}
            type="button"
            onClick={() => {
              setHeadingId(pair.heading)
              setBodyId(pair.body)
            }}
            className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100"
          >
            {pair.title}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm">
          <span className="text-neutral-600">Шрифт заголовка</span>
          <select
            value={headingId}
            onChange={(event) => setHeadingId(event.target.value)}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          >
            {FONTS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Шрифт текста</span>
          <select
            value={bodyId}
            onChange={(event) => setBodyId(event.target.value)}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          >
            {FONTS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Насыщенность</span>
          <select
            value={weight}
            onChange={(event) => setWeight(Number(event.target.value))}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          >
            {WEIGHTS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Размер: {formatNumber(size, 0)} px</span>
          <input
            type="range"
            min={12}
            max={48}
            step={1}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            className="mt-2 block w-full"
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="text-neutral-600">
          Межстрочный интервал: {formatNumber(lineHeight, 1)}
        </span>
        <input
          type="range"
          min={1}
          max={2.5}
          step={0.1}
          value={lineHeight}
          onChange={(event) => setLineHeight(Number(event.target.value))}
          className="mt-2 block w-full"
        />
      </label>

      <div className="overflow-hidden rounded border border-neutral-300 bg-white p-4">
        <div
          style={{
            fontFamily: heading.css,
            fontWeight: 700,
            fontSize: size * 1.8,
            lineHeight: 1.2,
          }}
          className="break-words"
        >
          {headingText || 'Заголовок'}
        </div>
        <div
          style={{
            fontFamily: body.css,
            fontWeight: weight,
            fontSize: size,
            lineHeight,
          }}
          className="mt-3 break-words whitespace-pre-wrap"
        >
          {bodyText || 'Текст примера появится здесь.'}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-neutral-600">Заголовок:</span>
        <code className="max-w-full break-all rounded bg-neutral-100 px-1 py-0.5">
          font-family: {heading.css};
        </code>
        <CopyButton text={`font-family: ${heading.css};`} />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-neutral-600">Текст:</span>
        <code className="max-w-full break-all rounded bg-neutral-100 px-1 py-0.5">
          font-family: {body.css};
        </code>
        <CopyButton text={`font-family: ${body.css};`} />
      </div>

      <p className="text-xs text-neutral-500">
        Шрифты системные и веб-безопасные: внешние файлы не загружаются, предпросмотр работает офлайн.
        На разных устройствах начертание может немного отличаться.
      </p>
    </div>
  )
}
