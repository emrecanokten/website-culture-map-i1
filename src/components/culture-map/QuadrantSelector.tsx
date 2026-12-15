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
            className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              selected
                ? 'border-gray-900 text-gray-900 bg-white shadow-sm'
                : 'border-gray-200 text-gray-600 bg-white hover:border-gray-400'
            }`}
          >
            {quadrant.title}
          </button>
        )
      })}
    </div>
  )
}
