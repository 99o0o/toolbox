import { beforeEach, describe, expect, it } from 'vitest'
import { RECENT_LIMIT, createStore, pushRecentTool, recentTools } from './storage'

type Profile = { name: string }

describe('storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    recentTools.reset()
  })

  it('пишет значение с версией и читает его в новом экземпляре стора', () => {
    const store = createStore<Profile>({ key: 'profile', version: 1, fallback: { name: '' } })
    expect(store.get()).toEqual({ name: '' })

    store.set({ name: 'Аня' })

    const raw = window.localStorage.getItem('toolbox:profile')
    expect(JSON.parse(raw ?? 'null')).toEqual({ v: 1, data: { name: 'Аня' } })

    const reopened = createStore<Profile>({ key: 'profile', version: 1, fallback: { name: '' } })
    expect(reopened.get()).toEqual({ name: 'Аня' })
  })

  it('поднимает данные со старой версии через миграцию', () => {
    window.localStorage.setItem(
      'toolbox:profile',
      JSON.stringify({ v: 1, data: { title: 'старое имя' } }),
    )

    const store = createStore<Profile>({
      key: 'profile',
      version: 2,
      fallback: { name: '' },
      migrations: { 1: (data) => ({ name: (data as { title: string }).title }) },
    })

    expect(store.get()).toEqual({ name: 'старое имя' })
  })

  it('держит не больше пяти недавних и поднимает повтор наверх', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) pushRecentTool(id)
    expect(recentTools.get()).toEqual(['f', 'e', 'd', 'c', 'b'])

    pushRecentTool('c')
    expect(recentTools.get()).toEqual(['c', 'f', 'e', 'd', 'b'])
    expect(recentTools.get()).toHaveLength(RECENT_LIMIT)
  })
})
