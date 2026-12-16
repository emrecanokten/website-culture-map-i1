'use client'

import { scales, type ScaleId } from '@/lib/culture-map'

type ScaleSelectorProps = {
  value: ScaleId
  onChange: (scaleId: ScaleId) => void
}

export default function ScaleSelector({ value, onChange }: ScaleSelectorProps) {
  return (
    <div role="tablist" aria-label="Culture Map scale">
      {scales.map((scale) => {
        const selected = scale.id === value
        return (
          <button
            key={scale.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(scale.id)}
            className={`block w-full border-t border-ink py-1.5 text-left text-sm ${
              selected
                ? 'font-bold text-ink'
                : 'font-normal text-ink-soft hover:text-ink'
            }`}
          >
            {scale.label}
          </button>
        )
      })}
    </div>
  )
}
