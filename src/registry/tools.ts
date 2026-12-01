import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export type ToolGroupId =
  | 'color'
  | 'media'
  | 'audio'
  | 'text'
  | 'finance'
  | 'home'
  | 'time'
  | 'devices'
  | 'utils'
  | 'ai'

export type ToolGroup = {
  id: ToolGroupId
  title: string
}

export type Tool = {
  id: string
  group: ToolGroupId
  title: string
  description: string
  tags: string[]
  icon?: string
  component: LazyExoticComponent<ComponentType>
}

export const TOOL_GROUPS: ToolGroup[] = [
  { id: 'color', title: 'Цвет и пипетка' },
  { id: 'media', title: 'Фото и графика' },
  { id: 'audio', title: 'Аудио и музыка' },
  { id: 'text', title: 'Текст и PDF' },
  { id: 'finance', title: 'Финансы' },
  { id: 'home', title: 'Быт и размеры' },
  { id: 'time', title: 'Время и пространство' },
  { id: 'devices', title: 'Проверка устройств' },
  { id: 'utils', title: 'Утилиты и фан' },
  { id: 'ai', title: 'ИИ-помощники' },
]

export const TOOLS: Tool[] = [
  {
    id: 'hello',
    group: 'utils',
    title: 'Демо-инструмент',
    description: 'Проверка реестра, ленивой загрузки и оболочки инструмента.',
    tags: ['hello', 'демо', 'тест', 'пример'],
    component: lazy(() => import('@/tools/demo/hello/Hello')),
  },
]

export function getTool(id: string): Tool | undefined {
  return TOOLS.find((tool) => tool.id === id)
}

export function getGroup(id: ToolGroupId): ToolGroup | undefined {
  return TOOL_GROUPS.find((group) => group.id === id)
}

export function toolsOfGroup(id: ToolGroupId): Tool[] {
  return TOOLS.filter((tool) => tool.group === id)
}

export function searchTools(query: string): Tool[] {
  const needle = query.trim().toLowerCase().replace(/ё/g, 'е')
  if (!needle) return TOOLS
  return TOOLS.filter((tool) => {
    const haystack = [tool.title, tool.description, ...tool.tags, tool.id]
      .join(' ')
      .toLowerCase()
      .replace(/ё/g, 'е')
    return haystack.includes(needle)
  })
}
