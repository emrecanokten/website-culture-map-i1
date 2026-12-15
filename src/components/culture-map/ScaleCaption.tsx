'use client'

import type { ScalePoles } from '@/lib/culture-map'

type ScaleCaptionProps = {
  scale: ScalePoles
}

export default function ScaleCaption({ scale }: ScaleCaptionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-dashed border-gray-200">
      <div>
        <h3
          className="text-sm font-semibold mb-2"
          style={{ color: scale.color }}
        >
          {scale.leftPole}
        </h3>
        <p className="text-sm text-gray-600 leading-relaxed">
          {scale.leftDefinition}
        </p>
      </div>
      <div>
        <h3
          className="text-sm font-semibold mb-2"
          style={{ color: scale.color }}
        >
          {scale.rightPole}
        </h3>
        <p className="text-sm text-gray-600 leading-relaxed">
          {scale.rightDefinition}
        </p>
      </div>
    </div>
  )
}
