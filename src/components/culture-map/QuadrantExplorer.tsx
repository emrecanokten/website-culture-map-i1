'use client'

import { useMemo, useState } from 'react'
import {
  getQuadrant,
  getQuadrantPoints,
  poleRelativeLabel,
  quadrants,
  type CountryId,
} from '@/lib/culture-map'
import QuadrantChart from './QuadrantChart'
import QuadrantSelector from './QuadrantSelector'
import ResponsiveChart from './ResponsiveChart'

const DEFAULT_QUADRANT = quadrants[0]?.id ?? 'comm_eval'

export default function QuadrantExplorer() {
  const [selectedQuadrantId, setSelectedQuadrantId] =
    useState(DEFAULT_QUADRANT)
  const [hoveredCountryId, setHoveredCountryId] = useState<CountryId | null>(
    null
  )

  const quadrant = useMemo(
    () => getQuadrant(selectedQuadrantId) ?? quadrants[0],
    [selectedQuadrantId]
  )
  const countryCount = useMemo(
    () => (quadrant ? getQuadrantPoints(quadrant).length : 0),
    [quadrant]
  )

  if (!quadrant) return null

  return (
    <div className="space-y-6">
      <QuadrantSelector
        value={selectedQuadrantId}
        onChange={(quadrantId) => {
          setSelectedQuadrantId(quadrantId)
          setHoveredCountryId(null)
        }}
      />
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          {quadrant.title}
        </h3>
        <p className="text-sm text-gray-500">
          {quadrant.y.highLabel} × {quadrant.x.lowLabel} through to{' '}
          {quadrant.y.lowLabel} × {quadrant.x.highLabel}
          <span className="text-gray-400">
            {' '}
            · {countryCount} {countryCount === 1 ? 'country' : 'countries'}
          </span>
        </p>
      </div>
      <ResponsiveChart
        minHeight={320}
        className="h-80 sm:h-96 md:h-[480px] rounded-lg overflow-hidden"
      >
        {({ width, height }) => (
          <QuadrantChart
            width={width}
            height={height}
            quadrant={quadrant}
            hoveredCountryId={hoveredCountryId}
            onHover={setHoveredCountryId}
          />
        )}
      </ResponsiveChart>
      <p className="text-xs text-gray-400">
        Positions combine the two scales. A country appears only if it has a
        score on both axes. Hover a country for both pole-relative readings.
        Axis labels name the poles; colour is not used to encode position.
      </p>
      <p className="sr-only">
        {quadrant.title}. Horizontal axis from {quadrant.x.lowLabel} to{' '}
        {quadrant.x.highLabel}. Vertical axis from {quadrant.y.lowLabel} to{' '}
        {quadrant.y.highLabel}. Countries:{' '}
        {getQuadrantPoints(quadrant)
          .map(
            (point) =>
              `${point.fullName}: ${poleRelativeLabel(
                point.xScore,
                quadrant.x.lowLabel,
                quadrant.x.highLabel
              )}; ${poleRelativeLabel(
                point.yScore,
                quadrant.y.lowLabel,
                quadrant.y.highLabel
              )}`
          )
          .join('. ')}
      </p>
    </div>
  )
}
