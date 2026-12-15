'use client'

import { useMemo, useState } from 'react'
import { getScale, getScalePoints, poleRelativeLabel, scales, type CountryId, type ScaleId } from '@/lib/culture-map'
import ResponsiveChart from './ResponsiveChart'
import ScaleCaption from './ScaleCaption'
import ScaleMap from './ScaleMap'
import ScaleScatter from './ScaleScatter'
import ScaleSelector from './ScaleSelector'

const DEFAULT_SCALE: ScaleId = 'communicating'

export default function ScaleExplorer() {
  const [selectedScaleId, setSelectedScaleId] =
    useState<ScaleId>(DEFAULT_SCALE)
  const [hoveredCountryId, setHoveredCountryId] = useState<CountryId | null>(
    null
  )

  const scale = useMemo(
    () => getScale(selectedScaleId) ?? scales[0],
    [selectedScaleId]
  )
  const countryCount = useMemo(
    () => (scale ? getScalePoints(scale.id).length : 0),
    [scale]
  )

  if (!scale) return null

  return (
    <div className="space-y-6">
      <ScaleSelector
        value={selectedScaleId}
        onChange={(scaleId) => {
          setSelectedScaleId(scaleId)
          setHoveredCountryId(null)
        }}
      />
      <div>
        <h3 className="text-lg font-semibold text-gray-900">
          {scale.label}
          <span className="ml-2 text-sm font-normal text-gray-400">
            {countryCount} {countryCount === 1 ? 'country' : 'countries'} on this
            scale
          </span>
        </h3>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <ResponsiveChart
          minHeight={96}
          className="h-24 sm:h-28 md:h-32 rounded-lg overflow-hidden"
        >
          {({ width, height }) => (
            <ScaleScatter
              width={width}
              height={height}
              scale={scale}
              hoveredCountryId={hoveredCountryId}
              onHover={setHoveredCountryId}
            />
          )}
        </ResponsiveChart>
        <ResponsiveChart
          minHeight={320}
          className="h-80 sm:h-[340px] md:h-[400px] rounded-lg overflow-hidden"
        >
          {({ width, height }) => (
            <ScaleMap
              width={width}
              height={height}
              scale={scale}
              hoveredCountryId={hoveredCountryId}
              onHover={setHoveredCountryId}
            />
          )}
        </ResponsiveChart>
      </div>
      <ScaleCaption scale={scale} />
      <p className="sr-only">
        {scale.label} from {scale.leftPole} to {scale.rightPole}. Countries
        from the left pole toward the right:{' '}
        {getScalePoints(scale.id)
          .map(
            (point) =>
              `${point.fullName}, ${poleRelativeLabel(
                point.score,
                scale.leftPole,
                scale.rightPole
              )}`
          )
          .join('; ')}
        . Grey countries on the map are not on this scale.
      </p>
      <p className="text-xs text-gray-400">
        Hover a country on the map or scatter to highlight it on both charts.
        Grey countries are not on the selected scale. Country names appear on
        hover; colour is a secondary cue.
      </p>
    </div>
  )
}
