export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return [...items]
  }
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

export function moveUp<T>(items: readonly T[], index: number): T[] {
  return moveItem(items, index, index - 1)
}

export function moveDown<T>(items: readonly T[], index: number): T[] {
  return moveItem(items, index, index + 1)
}

export function removeItem<T>(items: readonly T[], value: T): T[] {
  return items.filter((item) => item !== value)
}

export function selectAll(available: readonly number[]): Set<number> {
  return new Set(available)
}

export function invertSelection(
  available: readonly number[],
  selected: ReadonlySet<number>,
): Set<number> {
  return new Set(available.filter((page) => !selected.has(page)))
}

export function selectedInOrder(
  order: readonly number[],
  selected: ReadonlySet<number>,
): number[] {
  return order.filter((page) => selected.has(page))
}
