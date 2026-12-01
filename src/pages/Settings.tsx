import { Link } from 'react-router-dom'

export default function Settings() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-semibold">Настройки</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Раздел в разработке: здесь появятся экспорт и импорт данных в JSON, очистка хранилища и
        настройки ИИ-помощников.
      </p>
      <p className="mt-2">
        <Link to="/" className="underline underline-offset-2">
          На главную
        </Link>
      </p>
    </div>
  )
}
