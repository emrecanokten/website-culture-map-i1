export interface BeeswarmItem {
  id: string
  score: number
}

export interface BeeswarmPoint extends BeeswarmItem {
  x: number
  y: number
}

/** Pack dots around a baseline so similar scores do not sit on top of each other. */
export function layoutBeeswarm(
  items: BeeswarmItem[],
  xForScore: (score: number) => number,
  radius: number,
  baselineY: number
): BeeswarmPoint[] {
  const placed: BeeswarmPoint[] = []
  const minDistSq = (radius * 2.15) ** 2
  const sorted = [...items].sort(
    (a, b) => a.score - b.score || a.id.localeCompare(b.id)
  )

  for (const item of sorted) {
    const x = xForScore(item.score)
    let y = baselineY
    let step = 0

    while (
      placed.some((point) => {
        const dx = point.x - x
        const dy = point.y - y
        return dx * dx + dy * dy < minDistSq
      })
    ) {
      step += 1
      const direction = step % 2 === 0 ? 1 : -1
      y = baselineY + direction * Math.ceil(step / 2) * (radius * 1.2)
    }

    placed.push({ ...item, x, y })
  }

  return placed
}
