export type ElectricityResult = {
  kwhPerDay: number
  kwhPerMonth: number
  costPerDay: number
  costPerMonth: number
  costPerYear: number
}

export function electricityCost(
  powerW: number,
  hoursPerDay: number,
  daysPerMonth: number,
  tariff: number,
): ElectricityResult {
  const values = [powerW, hoursPerDay, daysPerMonth, tariff]
  if (values.some((value) => !Number.isFinite(value) || value < 0)) {
    return {
      kwhPerDay: Number.NaN,
      kwhPerMonth: Number.NaN,
      costPerDay: Number.NaN,
      costPerMonth: Number.NaN,
      costPerYear: Number.NaN,
    }
  }
  const kwhPerDay = (powerW / 1000) * hoursPerDay
  return {
    kwhPerDay,
    kwhPerMonth: kwhPerDay * daysPerMonth,
    costPerDay: kwhPerDay * tariff,
    costPerMonth: kwhPerDay * daysPerMonth * tariff,
    costPerYear: kwhPerDay * 365 * tariff,
  }
}
