import { createStore } from '@/lib/storage'

export const notepadStore = createStore<string>({
  key: 'notepad-text',
  version: 1,
  fallback: '',
})
