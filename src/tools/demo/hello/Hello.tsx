import { useState } from 'react'

export default function Hello() {
  const [name, setName] = useState('')

  return (
    <div className="max-w-md space-y-3">
      <p className="text-sm">
        Демо-инструмент: проверяет реестр, ленивую загрузку и оболочку. Можно удалить, когда
        появятся настоящие инструменты.
      </p>
      <label className="block text-sm">
        Ваше имя
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Например, Аня"
          className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
        />
      </label>
      <p className="rounded border border-neutral-300 p-2">
        {name.trim() ? `Привет, ${name.trim()}!` : 'Пока без имени.'}
      </p>
    </div>
  )
}
