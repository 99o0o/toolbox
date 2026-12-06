import { useEffect, useRef, useState } from 'react'
import { formatNumber } from '@/lib/format'

const SAMPLE =
  'Вставьте сюда текст выступления.\n\nНажмите «На весь экран», задайте скорость и размер шрифта. Пробел ставит прокрутку на паузу, если курсор не в поле ввода.'

export default function Teleprompter() {
  const [text, setText] = useState(SAMPLE)
  const [speed, setSpeed] = useState(40)
  const [fontSize, setFontSize] = useState(48)
  const [playing, setPlaying] = useState(false)
  const [mirror, setMirror] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const step = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.1)
      last = now
      const element = scrollRef.current
      if (element) {
        element.scrollTop += speed * delta
        if (element.scrollTop + element.clientHeight >= element.scrollHeight - 1) {
          setPlaying(false)
          return
        }
      }
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing, speed])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return
      event.preventDefault()
      setPlaying((prev) => !prev)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await containerRef.current?.requestFullscreen()
    } catch {
      // Браузер может запретить полноэкранный режим — остаёмся в обычном.
    }
  }

  const reset = () => {
    setPlaying(false)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  return (
    <div
      ref={containerRef}
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-neutral-950 text-neutral-100'
          : 'max-w-5xl space-y-4'
      }
    >
      {!fullscreen ? (
        <label className="block text-sm">
          <span className="text-neutral-600">Текст выступления</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2"
          />
        </label>
      ) : null}

      <div
        ref={scrollRef}
        className={
          fullscreen
            ? 'min-h-0 flex-1 overflow-y-auto px-4 py-16 sm:px-8'
            : 'h-[55vh] min-h-48 overflow-y-auto rounded border border-neutral-300 bg-white p-4'
        }
      >
        <div
          style={{
            fontSize,
            lineHeight: 1.5,
            transform: mirror ? 'scaleX(-1)' : undefined,
          }}
          className="mx-auto max-w-3xl break-words whitespace-pre-wrap"
        >
          {text || 'Здесь появится текст выступления.'}
        </div>
      </div>

      <div
        className={
          fullscreen
            ? 'flex flex-wrap items-center gap-2 border-t border-neutral-700 bg-neutral-900/95 px-3 py-2 text-sm'
            : 'flex flex-wrap items-center gap-2 text-sm'
        }
      >
        <button
          type="button"
          onClick={() => setPlaying((prev) => !prev)}
          className="rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-white"
        >
          {playing ? 'Пауза' : 'Продолжить'}
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100 hover:text-neutral-900"
        >
          {fullscreen ? 'Выйти из полноэкранного' : 'На весь экран'}
        </button>
        <button
          type="button"
          aria-pressed={mirror}
          onClick={() => setMirror((prev) => !prev)}
          className={
            mirror
              ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-white'
              : 'rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100 hover:text-neutral-900'
          }
        >
          Зеркало
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100 hover:text-neutral-900"
        >
          Сброс
        </button>
        <label className="flex min-w-40 flex-1 items-center gap-2">
          <span className="whitespace-nowrap text-xs">Скорость: {formatNumber(speed, 0)}</span>
          <input
            type="range"
            min={10}
            max={200}
            step={5}
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
            className="min-w-24 flex-1"
          />
        </label>
        <label className="flex min-w-40 flex-1 items-center gap-2">
          <span className="whitespace-nowrap text-xs">Шрифт: {formatNumber(fontSize, 0)}</span>
          <input
            type="range"
            min={20}
            max={120}
            step={2}
            value={fontSize}
            onChange={(event) => setFontSize(Number(event.target.value))}
            className="min-w-24 flex-1"
          />
        </label>
      </div>

      <p className={fullscreen ? 'px-3 pb-2 text-xs text-neutral-400' : 'text-xs text-neutral-500'}>
        Пробел — пауза и продолжение, когда фокус не в поле ввода. Esc выходит из полноэкранного режима.
      </p>
    </div>
  )
}
