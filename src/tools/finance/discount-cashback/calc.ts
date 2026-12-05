export type Deal = {
  discount: number
  cashback: number
  installment: number
}

export function effectiveDiscount(price: number, discountPercent: number): number {
  return price * (1 - discountPercent / 100)
}

export function effectiveCashback(price: number, cashbackPercent: number): number {
  return price * (1 - cashbackPercent / 100)
}

/** Приведённая стоимость платежей P/N по ставке r/1200 за k = 1..N. */
export function installmentNpv(
  price: number,
  months: number,
  annualRatePercent: number,
): number {
  const n = Math.floor(months)
  if (!(n > 0)) return Number.NaN
  const monthlyRate = annualRatePercent / 1200
  if (monthlyRate === 0) return price
  const payment = price / n
  let total = 0
  for (let k = 1; k <= n; k += 1) {
    total += payment / (1 + monthlyRate) ** k
  }
  return total
}

export function effectivePrices(
  price: number,
  discountPercent: number,
  cashbackPercent: number,
  months: number,
  annualRatePercent: number,
): Deal {
  return {
    discount: effectiveDiscount(price, discountPercent),
    cashback: effectiveCashback(price, cashbackPercent),
    installment: installmentNpv(price, months, annualRatePercent),
  }
}

export type OptionKey = 'discount' | 'cashback' | 'installment'

export function bestOption(deal: Deal): OptionKey | null {
  const options: { key: OptionKey; value: number }[] = [
    { key: 'discount', value: deal.discount },
    { key: 'cashback', value: deal.cashback },
    { key: 'installment', value: deal.installment },
  ]
  let best: OptionKey | null = null
  let bestValue = Number.POSITIVE_INFINITY
  for (const option of options) {
    if (Number.isFinite(option.value) && option.value < bestValue) {
      bestValue = option.value
      best = option.key
    }
  }
  return best
}
