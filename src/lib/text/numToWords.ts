const UNITS_MASCULINE = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять']
const UNITS_FEMININE = ['', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять']
const TEENS = [
  'десять',
  'одиннадцать',
  'двенадцать',
  'тринадцать',
  'четырнадцать',
  'пятнадцать',
  'шестнадцать',
  'семнадцать',
  'восемнадцать',
  'девятнадцать',
]
const TENS = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто']
const HUNDREDS = ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот']

type Gender = 'masculine' | 'feminine'
type PluralForms = [string, string, string]

type Group = { forms: PluralForms; gender: Gender }

const GROUPS: Group[] = [
  { forms: ['рубль', 'рубля', 'рублей'], gender: 'masculine' },
  { forms: ['тысяча', 'тысячи', 'тысяч'], gender: 'feminine' },
  { forms: ['миллион', 'миллиона', 'миллионов'], gender: 'masculine' },
  { forms: ['миллиард', 'миллиарда', 'миллиардов'], gender: 'masculine' },
  { forms: ['триллион', 'триллиона', 'триллионов'], gender: 'masculine' },
  { forms: ['квадриллион', 'квадриллиона', 'квадриллионов'], gender: 'masculine' },
]

const KOPECKS: PluralForms = ['копейка', 'копейки', 'копеек']

export function pluralForm(value: number, forms: PluralForms): string {
  const abs = Math.abs(Math.trunc(value))
  const lastTwo = abs % 100
  const last = abs % 10
  if (lastTwo >= 11 && lastTwo <= 14) return forms[2]
  if (last === 1) return forms[0]
  if (last >= 2 && last <= 4) return forms[1]
  return forms[2]
}

function tripletWords(value: number, gender: Gender): string[] {
  const words: string[] = []
  const hundreds = Math.floor(value / 100)
  const rest = value % 100
  if (hundreds > 0) words.push(HUNDREDS[hundreds])
  if (rest >= 10 && rest < 20) {
    words.push(TEENS[rest - 10])
  } else {
    const tens = Math.floor(rest / 10)
    const units = rest % 10
    if (tens > 0) words.push(TENS[tens])
    if (units > 0) words.push(gender === 'feminine' ? UNITS_FEMININE[units] : UNITS_MASCULINE[units])
  }
  return words
}

function integerWords(value: number): string {
  if (value === 0) return 'ноль'
  const triples: number[] = []
  let rest = value
  while (rest > 0) {
    triples.push(rest % 1000)
    rest = Math.floor(rest / 1000)
  }
  if (triples.length > GROUPS.length) return 'слишком большое число'

  const words: string[] = []
  for (let index = triples.length - 1; index >= 0; index -= 1) {
    const triple = triples[index]
    if (triple === 0) continue
    const group = GROUPS[index]
    words.push(...tripletWords(triple, group.gender))
    if (index > 0) words.push(pluralForm(triple, group.forms))
  }
  return words.join(' ')
}

export function numberToWords(value: number): string {
  if (!Number.isFinite(value)) return ''
  const sign = value < 0 ? 'минус ' : ''
  return sign + integerWords(Math.floor(Math.abs(value)))
}

export function rublesInWords(value: number): string {
  if (!Number.isFinite(value)) return ''
  const sign = value < 0 ? 'минус ' : ''
  const totalKopecks = Math.round(Math.abs(value) * 100)
  const rubles = Math.floor(totalKopecks / 100)
  const kopecks = totalKopecks % 100
  const rublesText = integerWords(rubles)
  const kopecksText = `${String(kopecks).padStart(2, '0')} ${pluralForm(kopecks, KOPECKS)}`
  return `${sign}${rublesText} ${pluralForm(rubles, GROUPS[0].forms)} ${kopecksText}`
}
