import { useState } from 'react'
import { formatFileSize } from '@/lib/format'

type ExportPanelProps = {
  defaultName: string
  sizeBytes: number
  onExport: (name: string) => void
}

const BUTTON =
  'rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50'

export default function ExportPanel({ defaultName, sizeBytes, onExport }: ExportPanelProps) {
  const [name, setName] = useState(defaultName)

  return (
    <section className="space-y-2 rounded border border-neutral-200 p-3">
      <h2 className="text-sm font-semibold">Экспорт</h2>
      <label className="block text-sm">
        Имя файла
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 w-full rounded border border-neutral-300 px-2 py-1 text-sm"
        />
      </label>
      <p className="text-sm text-neutral-600">WAV 16 бит · {formatFileSize(sizeBytes)}</p>
      <button type="button" className={BUTTON} onClick={() => onExport(name)}>
        Скачать WAV
      </button>
    </section>
  )
}
