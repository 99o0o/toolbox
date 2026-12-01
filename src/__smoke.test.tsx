import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import App from './App'

async function waitFor(check: () => boolean, timeout = 2000) {
  const started = Date.now()
  while (Date.now() - started < timeout) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })
    if (check()) return
  }
  throw new Error('Элемент не появился за отведённое время')
}

it('рендерит главную и ленивый инструмент', async () => {
  const scope = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
  scope.IS_REACT_ACT_ENVIRONMENT = true
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)

  window.location.hash = '#/'
  await act(async () => {
    root.render(<App />)
  })
  expect(host.textContent).toContain('Недавние')

  window.location.hash = '#/tool/hello'
  await waitFor(() => (host.textContent ?? '').includes('Ваше имя'))
  expect(host.textContent).toContain('Демо-инструмент')
  expect(host.textContent).toContain('Ваше имя')

  window.location.hash = '#/settings'
  await waitFor(() => (host.textContent ?? '').includes('Настройки'))
  expect(host.textContent).toContain('Настройки')

  await act(async () => {
    root.unmount()
  })
  host.remove()
})
