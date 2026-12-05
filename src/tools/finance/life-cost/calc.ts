export const WORK_HOURS_PER_MONTH = 160
export const WORK_HOURS_PER_DAY = 8

export function workHours(price: number, monthlyIncome: number): number {
  if (!(monthlyIncome > 0)) return Number.NaN
  return price / (monthlyIncome / WORK_HOURS_PER_MONTH)
}

export function workDays(price: number, monthlyIncome: number): number {
  if (!(monthlyIncome > 0)) return Number.NaN
  const dailyIncome = monthlyIncome / (WORK_HOURS_PER_MONTH / WORK_HOURS_PER_DAY)
  return price / dailyIncome
}

export function savingMonths(price: number, monthlyIncome: number, expenses: number): number {
  const free = monthlyIncome - expenses
  if (!(free > 0)) return Number.NaN
  return price / free
}

/** Доля цены от месячного дохода как дробь — для formatPercent. */
export function incomeShare(price: number, monthlyIncome: number): number {
  if (!(monthlyIncome > 0)) return Number.NaN
  return price / monthlyIncome
}
