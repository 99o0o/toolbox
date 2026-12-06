export function pickIndex(length: number, random: () => number = Math.random): number {
  if (!Number.isInteger(length) || length <= 0) return -1
  const value = Math.min(0.999999999, Math.max(0, random()))
  return Math.floor(value * length)
}

export function pickRandom<T>(items: readonly T[], random: () => number = Math.random): T | undefined {
  const index = pickIndex(items.length, random)
  return index < 0 ? undefined : items[index]
}
