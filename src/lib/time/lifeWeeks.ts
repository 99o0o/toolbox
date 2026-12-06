import { parseDateInput } from './dates'

const DAY_MS = 86_400_000
export const WEEKS_PER_YEAR = 52

export type LifeWeeks = {
  totalWeeks: number
  livedWeeks: number
  remainingWeeks: number
  percent: number
}

export function lifeWeeks(
  birth: string,
  expectancyYears: number,
  today = new Date(),
): LifeWeeks {
  const birthDate = parseDateInput(birth)
  if (!birthDate || !(expectancyYears > 0) || !Number.isFinite(expectancyYears)) {
    return {
      totalWeeks: Number.NaN,
      livedWeeks: Number.NaN,
      remainingWeeks: Number.NaN,
      percent: Number.NaN,
    }
  }
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const days = Math.max(0, Math.floor((todayUtc - birthDate.getTime()) / DAY_MS))
  const totalWeeks = Math.round(expectancyYears * WEEKS_PER_YEAR)
  const livedWeeks = Math.min(totalWeeks, Math.floor(days / 7))
  return {
    totalWeeks,
    livedWeeks,
    remainingWeeks: Math.max(0, totalWeeks - livedWeeks),
    percent: totalWeeks > 0 ? (livedWeeks / totalWeeks) * 100 : Number.NaN,
  }
}
