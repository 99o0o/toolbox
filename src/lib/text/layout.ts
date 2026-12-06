export type LayoutDirection = 'ru-en' | 'en-ru'

const RU_TO_EN: Record<string, string> = {
  й: 'q', ц: 'w', у: 'e', к: 'r', е: 't', н: 'y', г: 'u', ш: 'i', щ: 'o', з: 'p',
  х: '[', ъ: ']', ф: 'a', ы: 's', в: 'd', а: 'f', п: 'g', р: 'h', о: 'j', л: 'k',
  д: 'l', ж: ';', э: "'", я: 'z', ч: 'x', с: 'c', м: 'v', и: 'b', т: 'n', ь: 'm',
  б: ',', ю: '.', ё: '`',
}

// Обратно переводим только буквы: запятая, точка и скобки чаще остаются знаками.
const EN_TO_RU: Record<string, string> = Object.fromEntries(
  Object.entries(RU_TO_EN)
    .filter(([, en]) => /^[a-z]$/.test(en))
    .map(([ru, en]) => [en, ru]),
)

function convert(text: string, map: Record<string, string>): string {
  let result = ''
  for (const char of text) {
    const lower = char.toLowerCase()
    const mapped = map[lower]
    if (mapped === undefined) {
      result += char
      continue
    }
    result += char !== lower ? mapped.toUpperCase() : mapped
  }
  return result
}

/** Переводит текст между русской и английской раскладкой по физическим клавишам. */
export function mapLayout(text: string, direction: LayoutDirection): string {
  return convert(text, direction === 'ru-en' ? RU_TO_EN : EN_TO_RU)
}

export function flipLayoutDirection(direction: LayoutDirection): LayoutDirection {
  return direction === 'ru-en' ? 'en-ru' : 'ru-en'
}
