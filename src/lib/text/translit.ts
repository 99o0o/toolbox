export type TranslitScheme = 'gost' | 'simple'
export type TranslitDirection = 'ru-lat' | 'lat-ru'

type Pair = [ru: string, lat: string]

const GOST: Pair[] = [
  ['а', 'a'], ['б', 'b'], ['в', 'v'], ['г', 'g'], ['д', 'd'], ['е', 'e'],
  ['ё', 'yo'], ['ж', 'zh'], ['з', 'z'], ['и', 'i'], ['й', 'j'], ['к', 'k'],
  ['л', 'l'], ['м', 'm'], ['н', 'n'], ['о', 'o'], ['п', 'p'], ['р', 'r'],
  ['с', 's'], ['т', 't'], ['у', 'u'], ['ф', 'f'], ['х', 'x'], ['ц', 'cz'],
  ['ч', 'ch'], ['ш', 'sh'], ['щ', 'shh'], ['ъ', '"'], ['ы', "y'"], ['ь', "'"],
  ['э', "e'"], ['ю', 'yu'], ['я', 'ya'],
]

const SIMPLE: Pair[] = [
  ['а', 'a'], ['б', 'b'], ['в', 'v'], ['г', 'g'], ['д', 'd'], ['е', 'e'],
  ['ё', 'yo'], ['ж', 'zh'], ['з', 'z'], ['и', 'i'], ['й', 'y'], ['к', 'k'],
  ['л', 'l'], ['м', 'm'], ['н', 'n'], ['о', 'o'], ['п', 'p'], ['р', 'r'],
  ['с', 's'], ['т', 't'], ['у', 'u'], ['ф', 'f'], ['х', 'kh'], ['ц', 'ts'],
  ['ч', 'ch'], ['ш', 'sh'], ['щ', 'shch'], ['ъ', ''], ['ы', 'y'], ['ь', ''],
  ['э', 'e'], ['ю', 'yu'], ['я', 'ya'],
]

const TABLES: Record<TranslitScheme, Pair[]> = { gost: GOST, simple: SIMPLE }

function isUpper(char: string): boolean {
  return char !== char.toLowerCase() && char === char.toUpperCase()
}

function isLower(char: string | undefined): boolean {
  return char !== undefined && char === char.toLowerCase() && char !== char.toUpperCase()
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function ruToLat(text: string, table: Pair[]): string {
  const map = new Map(table.map(([ru, lat]) => [ru, lat]))
  const chars = Array.from(text)
  let result = ''
  chars.forEach((char, index) => {
    const lat = map.get(char.toLowerCase())
    if (lat === undefined) {
      result += char
      return
    }
    if (!isUpper(char)) {
      result += lat
      return
    }
    const next = chars[index + 1]
    result += lat.length > 1 && isLower(next) ? capitalize(lat) : lat.toUpperCase()
  })
  return result
}

function latToRu(text: string, table: Pair[]): string {
  const tokens = table
    .filter(([, lat]) => lat.length > 0)
    .map(([ru, lat]) => ({ ru, lat: lat.toLowerCase() }))
    .sort((a, b) => b.lat.length - a.lat.length)

  let result = ''
  let index = 0
  while (index < text.length) {
    const rest = text.slice(index).toLowerCase()
    const token = tokens.find((item) => rest.startsWith(item.lat))
    if (!token) {
      result += text[index]
      index += 1
      continue
    }
    result += isUpper(text[index]) ? token.ru.toUpperCase() : token.ru
    index += token.lat.length
  }
  return result
}

/** Транслитерация по ГОСТ 7.79-2000 (система Б) или упрощённой схеме. */
export function translit(
  text: string,
  scheme: TranslitScheme,
  direction: TranslitDirection,
): string {
  const table = TABLES[scheme]
  return direction === 'ru-lat' ? ruToLat(text, table) : latToRu(text, table)
}
