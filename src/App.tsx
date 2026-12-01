import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import Layout from '@/components/Layout'
import Home from '@/pages/Home'
import Settings from '@/pages/Settings'
import ToolPage from '@/pages/ToolPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="tool/:id" element={<ToolPage />} />
          <Route path="settings" element={<Settings />} />
          <Route
            path="*"
            element={
              <div>
                <h1 className="text-xl font-semibold">Страница не найдена</h1>
                <p className="mt-2">
                  <Link className="underline" to="/">
                    На главную
                  </Link>
                </p>
              </div>
            }
          />
        </Route>
      </Routes>
    </HashRouter>
  )
}
