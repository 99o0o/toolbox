import { useState } from 'react'
import { CARE_CATEGORIES, CARE_LABELS, type CareCategoryId } from '@/data/careLabels'
import CareIcon from './CareIcon'

type Filter = 'all' | CareCategoryId

export default function CareLabels() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const needle = query.trim().toLowerCase()

  const labels = CARE_LABELS.filter((label) => {
    if (filter !== 'all' && label.category !== filter) return false
    if (!needle) return true
    return `${label.title} ${label.meaning}`.toLowerCase().includes(needle)
  })

  const categories = CARE_CATEGORIES.filter(
    (category) => filter === 'all' || category.id === filter,
  )

  return (
    <div className="max-w-4xl space-y-4">
      <p className="text-sm text-neutral-600">
        Символы на бирке читаются слева направо: стирка, отбеливание, сушка, глажка, химчистка.
        Если символа нет — ограничения нет.
      </p>

      <div className="flex flex-wrap items-end gap-2">
        <label className="block min-w-0 flex-1 text-sm">
          <span className="text-neutral-600">Поиск</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Например, шерсть или 40"
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          />
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Категория</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
            className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
          >
            <option value="all">Все</option>
            {CARE_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {categories.map((category) => {
        const items = labels.filter((label) => label.category === category.id)
        if (!items.length) return null
        return (
          <section key={category.id} className="space-y-2">
            <div>
              <h2 className="text-base font-semibold">{category.title}</h2>
              <p className="text-xs text-neutral-500">{category.hint}</p>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((label) => (
                <li
                  key={label.id}
                  className="flex min-w-0 items-start gap-3 rounded border border-neutral-300 p-2"
                >
                  <span className="shrink-0 text-neutral-900">
                    <CareIcon id={label.id} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium break-words">{label.title}</p>
                    <p className="text-xs text-neutral-600 break-words">{label.meaning}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      {!labels.length ? (
        <p className="text-sm text-neutral-500">Ничего не найдено — попробуйте другое слово.</p>
      ) : null}

      <p className="text-xs text-neutral-500">
        Значения ориентированы на стандартные бытовые бирки. Точные условия всегда важнее символа:
        смотрите состав ткани и рекомендации производителя.
      </p>
    </div>
  )
}
