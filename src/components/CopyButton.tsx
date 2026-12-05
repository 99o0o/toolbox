import { useEffect, useRef, useState } from 'react'

type CopyButtonProps = {
  text: string
  label?: string
}

export default function CopyButton({ text, label = 'Скопировать' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) clearTimeout(timer.current)
    }
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (timer.current !== null) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      // Буфер обмена может быть недоступен — молча оставляем кнопку как есть.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Скопировано' : label}
      className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100"
    >
      {copied ? 'Скопировано' : label}
    </button>
  )
}
