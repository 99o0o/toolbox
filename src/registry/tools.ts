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
  {
    id: 'percent',
    group: 'finance',
    title: 'Проценты',
    description: 'Процент от числа, доля в процентах, прибавка и вычет процента.',
    tags: ['проценты', 'процент', 'доля', 'скидка', 'калькулятор'],
    component: lazy(() => import('@/tools/finance/percent/Percent')),
  },
  {
    id: 'unit-price',
    group: 'home',
    title: 'Цена за кг и литр',
    description: 'Сравнивает цену за килограмм, литр или штуку у двух товаров.',
    tags: ['цена', 'килограмм', 'литр', 'выгода', 'сравнение', 'магазин'],
    component: lazy(() => import('@/tools/home/unit-price/UnitPrice')),
  },
  {
    id: 'discount-cashback',
    group: 'finance',
    title: 'Скидка, кэшбэк или рассрочка',
    description: 'Сравнивает эффективную цену со скидкой, кэшбэком и рассрочкой.',
    tags: ['скидка', 'кэшбэк', 'рассрочка', 'вклад', 'цена', 'выгода'],
    component: lazy(() => import('@/tools/finance/discount-cashback/DiscountCashback')),
  },
  {
    id: 'life-cost',
    group: 'finance',
    title: 'Сколько жизни стоит',
    description: 'Переводит цену в часы работы, дни и месяцы накоплений.',
    tags: ['жизнь', 'часы', 'зарплата', 'накопления', 'доход', 'цена'],
    component: lazy(() => import('@/tools/finance/life-cost/LifeCost')),
  },
  {
    id: 'currency-converter',
    group: 'finance',
    title: 'Конвертер валют',
    description: 'Пересчитывает суммы по курсу ЦБ или ручному курсу, работает офлайн по кэшу.',
    tags: ['валюта', 'курс', 'доллар', 'евро', 'цб', 'обмен', 'конвертер'],
    component: lazy(() => import('@/tools/finance/currency-converter/CurrencyConverter')),
  },
  {
    id: 'inflation-calculator',
    group: 'finance',
    title: 'Калькулятор инфляции',
    description: 'Показывает, как инфляция в России и США меняла покупательную способность денег.',
    tags: ['инфляция', 'цены', 'покупательная способность', 'росстат', 'деньги', 'калькулятор'],
    component: lazy(() => import('@/tools/finance/inflation-calculator/InflationCalculator')),
  },
  {
    id: 'ppi',
    group: 'devices',
    title: 'PPI экрана',
    description: 'Считает плотность пикселей и размер пикселя по диагонали и разрешению.',
    tags: ['ppi', 'экран', 'плотность', 'пиксели', 'монитор', 'диагональ'],
    component: lazy(() => import('@/tools/devices/ppi/Ppi')),
  },
  {
    id: 'sleep',
    group: 'home',
    title: 'Калькулятор сна',
    description: 'Подсказывает время отбоя и подъёма по циклам сна 90 минут.',
    tags: ['сон', 'циклы', 'отбой', 'подъём', 'время', 'здоровье'],
    component: lazy(() => import('@/tools/home/sleep/Sleep')),
  },
  {
    id: 'bmi',
    group: 'home',
    title: 'ИМТ',
    description: 'Индекс массы тела, категория по ВОЗ и здоровый диапазон веса.',
    tags: ['имт', 'bmi', 'вес', 'рост', 'здоровье', 'категория'],
    component: lazy(() => import('@/tools/home/bmi/Bmi')),
  },
  {
    id: 'randomizer',
    group: 'utils',
    title: 'Рандомайзер',
    description: 'Монетка, случайные числа и деление на команды.',
    tags: ['рандом', 'случайное', 'числа', 'монетка', 'команды', 'жребий'],
    component: lazy(() => import('@/tools/utils/randomizer/Randomizer')),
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
