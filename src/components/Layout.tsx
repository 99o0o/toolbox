import { useEffect, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import SearchPalette from '@/components/SearchPalette'
import Sidebar from '@/components/Sidebar'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <header className="border-b border-neutral-300">
        <div className="flex flex-wrap items-center gap-2 px-3 py-2">
          <button
            type="button"
            className="rounded border border-neutral-300 px-2 py-1 text-sm md:hidden"
            onClick={() => setSidebarOpen((value) => !value)}
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? 'Закрыть' : 'Меню'}
          </button>
          <Link to="/" className="mr-auto font-semibold">
            Личный комбайн
          </Link>
          <button
            type="button"
            className="rounded border border-neutral-300 px-2 py-1 text-sm"
            onClick={() => setPaletteOpen(true)}
          >
            Поиск <span className="hidden sm:inline">(Ctrl+K)</span>
          </button>
          <Link to="/settings" className="rounded border border-neutral-300 px-2 py-1 text-sm">
            Настройки
          </Link>
        </div>
      </header>

      <div className="flex flex-col md:flex-row">
        <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
        <main className="min-w-0 flex-1 px-3 py-4">
          <Outlet />
        </main>
      </div>

      <SearchPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}
