'use client'

import { SCALE_COLORS, scales, type ScaleId } from '@/lib/culture-map'

type ScaleSelectorProps = {
  value: ScaleId
  onChange: (scaleId: ScaleId) => void
}

export default function ScaleSelector({ value, onChange }: ScaleSelectorProps) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="tablist"
      aria-label="Culture Map scale"
    >
      {scales.map((scale) => {
        const selected = scale.id === value
        return (
          <button
            key={scale.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(scale.id)}
            className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              selected
                ? 'border-gray-900 text-gray-900 bg-white shadow-sm'
                : 'border-gray-200 text-gray-600 bg-white hover:border-gray-400'
            }`}
          >
            <span
              className="mr-2 h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: SCALE_COLORS[scale.id] }}
              aria-hidden="true"
            />
            {scale.label}
          </button>
        )
      })}
    </div>
  )
}
