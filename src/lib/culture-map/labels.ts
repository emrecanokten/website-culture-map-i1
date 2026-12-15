/** Tertile split of a 0–100 score into a pole-relative phrase for tooltips. */
export function poleRelativeLabel(
  score: number,
  leftPole: string,
  rightPole: string
): string {
  if (score <= 33) return `closer to ${leftPole}`
  if (score >= 67) return `closer to ${rightPole}`
  return `between ${leftPole} and ${rightPole}`
}
