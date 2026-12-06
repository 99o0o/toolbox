export type SymbolItem = {
  char: string
  name: string
}

export type SymbolCategory = {
  id: string
  title: string
  items: SymbolItem[]
}

export const SYMBOL_CATEGORIES: SymbolCategory[] = [
  {
    id: 'arrows',
    title: 'Стрелки',
    items: [
      { char: '←', name: 'стрелка влево' }, { char: '→', name: 'стрелка вправо' },
      { char: '↑', name: 'стрелка вверх' }, { char: '↓', name: 'стрелка вниз' },
      { char: '↔', name: 'стрелка влево-вправо' }, { char: '↕', name: 'стрелка вверх-вниз' },
      { char: '⇐', name: 'двойная стрелка влево' }, { char: '⇒', name: 'двойная стрелка вправо' },
      { char: '⇔', name: 'двойная стрелка туда-обратно' }, { char: '⇄', name: 'обмен' },
      { char: '⇅', name: 'вертикальный обмен' }, { char: '↖', name: 'вверх-влево' },
      { char: '↗', name: 'вверх-вправо' }, { char: '↘', name: 'вниз-вправо' },
      { char: '↙', name: 'вниз-влево' }, { char: '↺', name: 'против часовой' },
      { char: '↻', name: 'по часовой' }, { char: '⟲', name: 'контур против часовой' },
      { char: '⟳', name: 'контур по часовой' }, { char: '⤴', name: 'поворот вверх' },
      { char: '⤵', name: 'поворот вниз' }, { char: '↩', name: 'возврат влево' },
      { char: '↪', name: 'возврат вправо' }, { char: '⬅', name: 'жирная влево' },
      { char: '➡', name: 'жирная вправо' }, { char: '⬆', name: 'жирная вверх' },
      { char: '⬇', name: 'жирная вниз' },
    ],
  },
  {
    id: 'math',
    title: 'Математика',
    items: [
      { char: '±', name: 'плюс-минус' }, { char: '×', name: 'умножение' },
      { char: '÷', name: 'деление' }, { char: '≠', name: 'не равно' },
      { char: '≈', name: 'примерно равно' }, { char: '≤', name: 'меньше или равно' },
      { char: '≥', name: 'больше или равно' }, { char: '∞', name: 'бесконечность' },
      { char: '√', name: 'квадратный корень' }, { char: '∑', name: 'сумма' },
      { char: '∏', name: 'произведение' }, { char: '∫', name: 'интеграл' },
      { char: '∂', name: 'частная производная' }, { char: '∆', name: 'дельта' },
      { char: '∇', name: 'набла' }, { char: '∈', name: 'принадлежит' },
      { char: '∉', name: 'не принадлежит' }, { char: '⊂', name: 'подмножество' },
      { char: '⊃', name: 'надмножество' }, { char: '∪', name: 'объединение' },
      { char: '∩', name: 'пересечение' }, { char: '∅', name: 'пустое множество' },
      { char: '∀', name: 'для всех' }, { char: '∃', name: 'существует' },
      { char: '∴', name: 'следовательно' }, { char: '∵', name: 'потому что' },
      { char: 'π', name: 'пи' }, { char: '°', name: 'градус' },
      { char: '′', name: 'минута' }, { char: '″', name: 'секунда' },
      { char: 'ℓ', name: 'литр' }, { char: 'ℏ', name: 'постоянная Планка' },
    ],
  },
  {
    id: 'currency',
    title: 'Валюты',
    items: [
      { char: '₽', name: 'рубль' }, { char: '$', name: 'доллар' },
      { char: '€', name: 'евро' }, { char: '£', name: 'фунт стерлингов' },
      { char: '¥', name: 'иена и юань' }, { char: '¢', name: 'цент' },
      { char: '₩', name: 'вона' }, { char: '₹', name: 'рупия' },
      { char: '₺', name: 'лира' }, { char: '₴', name: 'гривна' },
      { char: '₿', name: 'биткоин' }, { char: '¤', name: 'знак валюты' },
      { char: '₪', name: 'шекель' }, { char: '₫', name: 'донг' },
      { char: '₱', name: 'песо' }, { char: '₦', name: 'найра' },
      { char: '₡', name: 'колон' }, { char: '₲', name: 'гуарани' },
      { char: '₸', name: 'тенге' }, { char: '₮', name: 'тугрик' },
      { char: '₭', name: 'кип' }, { char: '₾', name: 'лари' },
      { char: '₼', name: 'манат' }, { char: '₥', name: 'милль' },
    ],
  },
  {
    id: 'typography',
    title: 'Типографика',
    items: [
      { char: '—', name: 'длинное тире' }, { char: '–', name: 'среднее тире' },
      { char: '‒', name: 'цифровое тире' }, { char: '―', name: 'горизонтальная черта' },
      { char: '…', name: 'многоточие' }, { char: '«', name: 'левая ёлочка' },
      { char: '»', name: 'правая ёлочка' }, { char: '„', name: 'нижняя кавычка' },
      { char: '“', name: 'левая лапка' }, { char: '”', name: 'правая лапка' },
      { char: '‘', name: 'левая одинарная' }, { char: '’', name: 'правая одинарная' },
      { char: '‚', name: 'нижняя одинарная' }, { char: '‹', name: 'левый уголок' },
      { char: '›', name: 'правый уголок' }, { char: '§', name: 'параграф' },
      { char: '¶', name: 'абзац' }, { char: '†', name: 'крестик' },
      { char: '‡', name: 'двойной крестик' }, { char: '•', name: 'буллит' },
      { char: '·', name: 'интерпункт' }, { char: '‰', name: 'промилле' },
      { char: '№', name: 'номер' }, { char: '©', name: 'копирайт' },
      { char: '®', name: 'зарегистрировано' }, { char: '™', name: 'торговая марка' },
      { char: '⁂', name: 'астеризм' }, { char: '※', name: 'ссылочный знак' },
      { char: '⁓', name: 'волнистое тире' },
    ],
  },
  {
    id: 'geometry',
    title: 'Геометрия',
    items: [
      { char: '■', name: 'квадрат' }, { char: '□', name: 'пустой квадрат' },
      { char: '▪', name: 'малый квадрат' }, { char: '▫', name: 'малый пустой квадрат' },
      { char: '▲', name: 'треугольник вверх' }, { char: '△', name: 'пустой треугольник вверх' },
      { char: '▼', name: 'треугольник вниз' }, { char: '▽', name: 'пустой треугольник вниз' },
      { char: '◆', name: 'ромб' }, { char: '◇', name: 'пустой ромб' },
      { char: '○', name: 'круг' }, { char: '●', name: 'закрашенный круг' },
      { char: '◯', name: 'большой круг' }, { char: '◐', name: 'половина круга' },
      { char: '◑', name: 'половина круга' }, { char: '◒', name: 'четверть круга' },
      { char: '◓', name: 'четверть круга' }, { char: '★', name: 'звезда' },
      { char: '☆', name: 'пустая звезда' }, { char: '✦', name: 'четырёхлучевая звезда' },
      { char: '✧', name: 'пустая четырёхлучевая' }, { char: '⬟', name: 'пятиугольник' },
      { char: '⬢', name: 'шестиугольник' }, { char: '▬', name: 'прямоугольник' },
      { char: '▭', name: 'пустой прямоугольник' },
    ],
  },
  {
    id: 'misc',
    title: 'Прочее',
    items: [
      { char: '✓', name: 'галочка' }, { char: '✔', name: 'жирная галочка' },
      { char: '✗', name: 'крестик' }, { char: '✘', name: 'жирный крестик' },
      { char: '☀', name: 'солнце' }, { char: '☁', name: 'облако' },
      { char: '☂', name: 'зонт' }, { char: '☃', name: 'снеговик' },
      { char: '☎', name: 'телефон' }, { char: '☏', name: 'телефон' },
      { char: '✉', name: 'конверт' }, { char: '✂', name: 'ножницы' },
      { char: '✎', name: 'карандаш' }, { char: '✏', name: 'карандаш' },
      { char: '⌚', name: 'часы' }, { char: '⌛', name: 'песочные часы' },
      { char: '⚡', name: 'молния' }, { char: '⚙', name: 'шестерёнка' },
      { char: '⚖', name: 'весы' }, { char: '⚕', name: 'медицина' },
      { char: '♀', name: 'женский знак' }, { char: '♂', name: 'мужской знак' },
      { char: '♥', name: 'сердце' }, { char: '♡', name: 'пустое сердце' },
      { char: '♪', name: 'нота' }, { char: '♫', name: 'ноты' },
      { char: '☺', name: 'улыбка' }, { char: '☻', name: 'улыбка' },
      { char: '☹', name: 'грусть' }, { char: '⚠', name: 'предупреждение' },
      { char: '☢', name: 'радиация' }, { char: '☣', name: 'биологическая опасность' },
      { char: '♻', name: 'переработка' }, { char: '⚑', name: 'флаг' },
    ],
  },
]

export function symbolCode(char: string): string {
  const code = char.codePointAt(0) ?? 0
  return `U+${code.toString(16).toUpperCase().padStart(4, '0')}`
}

export function searchSymbols(query: string, categoryId = 'all'): SymbolItem[] {
  const needle = query.trim().toLowerCase()
  const categories =
    categoryId === 'all'
      ? SYMBOL_CATEGORIES
      : SYMBOL_CATEGORIES.filter((category) => category.id === categoryId)
  return categories.flatMap((category) =>
    category.items.filter((item) => {
      if (!needle) return true
      return (
        item.char === needle ||
        item.name.toLowerCase().includes(needle) ||
        symbolCode(item.char).toLowerCase().includes(needle)
      )
    }),
  )
}
