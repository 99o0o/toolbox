/** A : B = C : X → X. При A = 0 решения нет (NaN). */
export function solveProportion(a: number, b: number, c: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || a === 0) {
    return Number.NaN
  }
  return (b * c) / a
}

export type ProportionKind = 'direct' | 'inverse'

/**
 * Прямая: knownSource → knownTarget, source → ? (target растёт вместе с source).
 * Обратная: knownSource → knownTarget, source → ? (target падает).
 */
export function proportionalValue(
  knownSource: number,
  knownTarget: number,
  source: number,
  kind: ProportionKind,
): number {
  if (
    !Number.isFinite(knownSource) ||
    !Number.isFinite(knownTarget) ||
    !Number.isFinite(source) ||
    knownSource === 0 ||
    (kind === 'inverse' && source === 0)
  ) {
    return Number.NaN
  }
  return kind === 'direct'
    ? (knownTarget * source) / knownSource
    : (knownTarget * knownSource) / source
}
