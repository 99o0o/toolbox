import { useEffect, useRef, useState } from 'react'
import { parseColor, readableText } from '@/lib/color/convert'

type ColorChipProps = {
  hex: string
  onPick?: (hex: string) => void
  title?: string
}

export default function ColorChip({ hex, onPick, title }: ColorChipProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) clearTimeout(timer.current)
    }
  }, [])

  const color = parseColor(hex) ?? { r: 255, g: 255, b: 255, a: 1 }

  const handleClick = async () => {
    onPick?.(hex)
    try {
      await navigator.clipboard.writeText(hex)
      setCopied(true)
      if (timer.current !== null) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1200)
    } catch {
      // Буфер обмена может быть недоступен — цвет всё равно выбран.
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title={title ?? `Взять ${hex} и скопировать`}
      className="min-w-0 overflow-hidden rounded border border-neutral-300 text-left"
      style={{ background: hex, color: readableText(color) }}
    >
      <span className="block h-10 sm:h-12" />
      <span className="block truncate px-1.5 py-1 text-[11px] font-medium">
        {copied ? '✓' : hex}
      </span>
    </button>
  )
}
