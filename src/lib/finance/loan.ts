export type PaymentType = 'annuity' | 'differentiated'

export type LoanInput = {
  amount: number
  annualRate: number
  months: number
  type: PaymentType
}

export type LoanRow = {
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
}

export type LoanResult = {
  monthlyPayment: number
  firstPayment: number
  lastPayment: number
  totalPayment: number
  totalInterest: number
  schedule: LoanRow[]
}

export type MortgageInput = Omit<LoanInput, 'amount'> & {
  price: number
  downPayment: number
}

export type MortgageResult = LoanResult & {
  price: number
  downPayment: number
  loanAmount: number
}

export function calculateLoan(input: LoanInput): LoanResult | null {
  const { amount, annualRate, type } = input
  const months = Math.round(input.months)

  if (
    ![amount, annualRate, months].every(Number.isFinite) ||
    amount <= 0 ||
    annualRate < 0 ||
    months < 1 ||
    months > 1200
  ) {
    return null
  }

  const monthlyRate = annualRate / 100 / 12
  const schedule: LoanRow[] = []
  let balance = amount
  let totalPayment = 0
  let totalInterest = 0

  if (type === 'annuity') {
    const payment =
      monthlyRate === 0
        ? amount / months
        : (amount * monthlyRate) / (1 - (1 + monthlyRate) ** -months)

    for (let month = 1; month <= months; month += 1) {
      const interest = balance * monthlyRate
      const isLast = month === months
      const principal = isLast ? balance : payment - interest
      const actualPayment = isLast ? principal + interest : payment

      balance = Math.max(0, balance - principal)
      totalPayment += actualPayment
      totalInterest += interest
      schedule.push({
        month,
        payment: actualPayment,
        principal,
        interest,
        balance,
      })
    }

    return {
      monthlyPayment: payment,
      firstPayment: schedule[0]?.payment ?? 0,
      lastPayment: schedule[schedule.length - 1]?.payment ?? 0,
      totalPayment,
      totalInterest,
      schedule,
    }
  }

  const principalPart = amount / months
  for (let month = 1; month <= months; month += 1) {
    const interest = balance * monthlyRate
    const principal = month === months ? balance : principalPart
    const payment = principal + interest

    balance = Math.max(0, balance - principal)
    totalPayment += payment
    totalInterest += interest
    schedule.push({ month, payment, principal, interest, balance })
  }

  return {
    monthlyPayment: schedule[0]?.payment ?? 0,
    firstPayment: schedule[0]?.payment ?? 0,
    lastPayment: schedule[schedule.length - 1]?.payment ?? 0,
    totalPayment,
    totalInterest,
    schedule,
  }
}

export function calculateMortgage(input: MortgageInput): MortgageResult | null {
  const { price, downPayment } = input
  if (
    ![price, downPayment].every(Number.isFinite) ||
    price <= 0 ||
    downPayment < 0 ||
    downPayment >= price
  ) {
    return null
  }

  const loanAmount = price - downPayment
  const loan = calculateLoan({
    amount: loanAmount,
    annualRate: input.annualRate,
    months: input.months,
    type: input.type,
  })
  if (!loan) return null
  return { ...loan, price, downPayment, loanAmount }
}
