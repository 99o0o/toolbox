export type NumbersResult = { values: number[]; error: string | null }
export type TeamsResult = { teams: string[][]; error: string | null }

function pick(lo: number, range: number, rng: () => number): number {
  const r = Math.min(Math.max(rng(), 0), 0.9999999999)
  return lo + Math.floor(r * range)
}

export function coinFlip(rng: () => number = Math.random): string {
  return rng() < 0.5 ? 'орёл' : 'решка'
}

export function randomInts(
  min: number,
  max: number,
  count: number,
  unique: boolean,
  rng: () => number = Math.random,
): NumbersResult {
  const lo = Math.ceil(min)
  const hi = Math.floor(max)
  const n = Math.floor(count)
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || !Number.isFinite(n)) {
    return { values: [], error: 'Введите минимум, максимум и количество.' }
  }
  if (lo > hi) return { values: [], error: 'Минимум больше максимума.' }
  if (n <= 0) return { values: [], error: 'Количество должно быть больше нуля.' }
  const range = hi - lo + 1
  if (unique && n > range) {
    return {
      values: [],
      error: `Без повторов из диапазона ${lo}…${hi} можно взять не больше ${range}.`,
    }
  }

  if (!unique) {
    const values: number[] = []
    for (let i = 0; i < n; i += 1) values.push(pick(lo, range, rng))
    return { values, error: null }
  }

  const values: number[] = []
  const seen = new Set<number>()
  const maxAttempts = n * 1000 + 1000
  let attempts = 0
  while (values.length < n && attempts < maxAttempts) {
    attempts += 1
    const candidate = pick(lo, range, rng)
    if (!seen.has(candidate)) {
      seen.add(candidate)
      values.push(candidate)
    }
  }
  for (let value = lo; values.length < n && value <= hi; value += 1) {
    if (!seen.has(value)) {
      seen.add(value)
      values.push(value)
    }
  }
  return { values, error: null }
}

export function parseNames(input: string): string[] {
  return input
    .split(/[,\n]/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0)
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = pick(0, i + 1, rng)
    const temp = copy[i]
    copy[i] = copy[j]
    copy[j] = temp
  }
  return copy
}

export function makeTeams(
  names: string[],
  teamCount: number,
  rng: () => number = Math.random,
): TeamsResult {
  const count = Math.floor(teamCount)
  if (names.length < 2) return { teams: [], error: 'Нужно хотя бы два имени.' }
  if (!Number.isFinite(count) || count < 2) {
    return { teams: [], error: 'Команд должно быть минимум 2.' }
  }
  if (count > names.length) {
    return { teams: [], error: `Команд не может быть больше, чем имён (${names.length}).` }
  }

  const shuffled = shuffle(names, rng)
  const teams: string[][] = Array.from({ length: count }, () => [])
  shuffled.forEach((name, index) => {
    teams[index % count].push(name)
  })
  return { teams, error: null }
}
