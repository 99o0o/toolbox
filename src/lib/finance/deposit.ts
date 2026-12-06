export type Capitalization = 'monthly' | 'quarterly' | 'none'

export type DepositInput = {
  amount: number
  annualRate: number
  months: number
  monthlyTopUp: number
  capitalization: Capitalization
}

export type DepositRow = {
  month: number
  topUp: number
  interest: number
  balance: number
}

export type DepositResult = {
  finalAmount: number
  interest: number
  contributions: number
  yieldRate: number
  schedule: DepositRow[]
}

export function calculateDeposit(input: DepositInput): DepositResult | null {
  const { amount, annualRate, monthlyTopUp, capitalization } = input
  const months = Math.round(input.months)

  if (
    ![amount, annualRate, monthlyTopUp, months].every(Number.isFinite) ||
    amount < 0 ||
    annualRate < 0 ||
    monthlyTopUp < 0 ||
    months < 1 ||
    months > 1200
  ) {
    return null
  }

  const monthlyRate = annualRate / 100 / 12
  let balance = amount
  let accrued = 0
  let totalInterest = 0
  const schedule: DepositRow[] = []

  for (let month = 1; month <= months; month += 1) {
    const interest = balance * monthlyRate
    accrued += interest
    totalInterest += interest

    const capitalize =
      capitalization === 'monthly' || (capitalization === 'quarterly' && month % 3 === 0)
    if (capitalize) {
      balance += accrued
      accrued = 0
    }

    if (monthlyTopUp > 0) balance += monthlyTopUp

    schedule.push({
      month,
      topUp: monthlyTopUp,
      interest,
      balance: balance + accrued,
    })
  }

  const finalAmount = balance + accrued
  const contributions = amount + monthlyTopUp * months

  return {
    finalAmount,
    interest: totalInterest,
    contributions,
    yieldRate: contributions > 0 ? totalInterest / contributions : 0,
    schedule,
  }
}
