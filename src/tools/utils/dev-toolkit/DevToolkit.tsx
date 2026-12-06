import { useState } from 'react'
import { Base64Panel, Sha256Panel, UnixPanel, UuidPanel } from './panels'

type Tab = 'base64' | 'sha256' | 'uuid' | 'unix'

const TABS: { id: Tab; label: string }[] = [
  { id: 'base64', label: 'Base64' },
  { id: 'sha256', label: 'SHA-256' },
  { id: 'uuid', label: 'UUID' },
  { id: 'unix', label: 'Unix-время' },
]

export default function DevToolkit() {
  const [tab, setTab] = useState<Tab>('base64')

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Мини-набор">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={
              tab === item.id
                ? 'rounded border border-neutral-900 bg-neutral-900 px-3 py-1 text-sm text-white'
                : 'rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100'
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded border border-neutral-300 p-3">
        {tab === 'base64' ? <Base64Panel /> : null}
        {tab === 'sha256' ? <Sha256Panel /> : null}
        {tab === 'uuid' ? <UuidPanel /> : null}
        {tab === 'unix' ? <UnixPanel /> : null}
      </div>
    </div>
  )
}
