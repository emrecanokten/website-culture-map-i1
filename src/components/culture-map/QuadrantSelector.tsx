'use client'

import { quadrants } from '@/lib/culture-map'

type QuadrantSelectorProps = {
  value: string
  onChange: (quadrantId: string) => void
}

export default function QuadrantSelector({
  value,
  onChange,
}: QuadrantSelectorProps) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="tablist"
      aria-label="Culture Map quadrant"
    >
      {quadrants.map((quadrant) => {
        const selected = quadrant.id === value
        return (
          <button
            key={quadrant.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(quadrant.id)}
            className={`inline-flex items-center border px-3 py-1.5 text-sm transition-colors ${
              selected
                ? 'border-ink text-ink bg-paper'
                : 'border-ink text-ink-soft bg-paper hover:border-ink'
            }`}
          >
            {quadrant.title}
          </button>
        )
      })}
    </div>
  )
}
