'use client'

import { useMemo, useState } from 'react'
import {
  countries,
  countryIds,
  getScale,
  getScalePoints,
  poleRelativeLabel,
  scales,
  type CountryId,
  type ScaleId,
} from '@/lib/culture-map'
import ResponsiveChart from './ResponsiveChart'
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
  const points = useMemo(
    () => (scale ? getScalePoints(scale.id) : []),
    [scale]
  )
  const missingNames = useMemo(() => {
    const present = new Set(points.map((point) => point.countryId))
    return countryIds
      .filter((id) => !present.has(id))
      .map((id) => countries[id]?.fullName ?? id)
  }, [points])

  if (!scale) return null

  const low = points[0]
  const high = points[points.length - 1]
  const gapSentence =
    low && high && low.countryId !== high.countryId
      ? `${low.fullName} to ${high.fullName} is the wide gap on this scale.`
      : low
        ? `${low.fullName} is the only country on this scale.`
        : 'No countries are published on this scale.'

  return (
    <div>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_minmax(0,16rem)] lg:gap-x-10">
        <div className="min-w-0">
          <h3 className="mb-4 max-w-full font-serif text-4xl font-bold leading-[0.95] tracking-tight [overflow-wrap:anywhere]">
            {scale.label}
          </h3>
          <ScaleSelector
            value={selectedScaleId}
            onChange={(scaleId) => {
              setSelectedScaleId(scaleId)
              setHoveredCountryId(null)
            }}
          />
        </div>

        <div className="min-w-0">
          <p key={scale.id} className="gap-callout mb-4 font-serif text-[1.35rem] leading-snug">
            {gapSentence}
          </p>
          <ResponsiveChart
            minHeight={220}
            className="h-56 overflow-hidden md:h-72"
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
          <p className="mt-3 text-sm text-ink-soft">
            {points.length} {points.length === 1 ? 'country' : 'countries'} on
            this scale.
            {missingNames.length > 0 && (
              <>
                {' '}
                Not on this scale:{' '}
                {missingNames.length <= 4
                  ? `${missingNames.join(', ')}.`
                  : `${missingNames.slice(0, 3).join(', ')}, and ${missingNames.length - 3} more.`}
              </>
            )}
          </p>
        </div>

        <aside className="border-t border-ink pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <h3 className="mb-2 font-serif text-xl font-bold">{scale.leftPole}</h3>
          <p className="text-sm leading-relaxed text-ink-soft">
            {scale.leftDefinition}
          </p>
          <h3 className="mb-2 mt-6 font-serif text-xl font-bold">
            {scale.rightPole}
          </h3>
          <p className="text-sm leading-relaxed text-ink-soft">
            {scale.rightDefinition}
          </p>
          <p className="mt-6 border-t border-ink pt-3 text-xs leading-relaxed text-ink-soft">
            Positions are approximate transcriptions from Erin Meyer,{' '}
            <em>The Culture Map</em> (2014). Not official data.
          </p>
        </aside>
      </div>

      <div className="mt-10">
        <ResponsiveChart
          minHeight={320}
          className="h-80 overflow-hidden sm:h-[340px] md:h-[400px]"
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
      <p className="sr-only">
        {scale.label} from {scale.leftPole} to {scale.rightPole}. Countries
        from the left pole toward the right:{' '}
        {points
          .map(
            (point) =>
              `${point.fullName}, ${poleRelativeLabel(
                point.score,
                scale.leftPole,
                scale.rightPole
              )}`
          )
          .join('; ')}
        . Countries drawn in the empty tint are not on this scale.
      </p>
      <p className="mt-4 text-xs text-ink-soft">
        Hover a country on the map or scatter to highlight it on both charts.
        The empty tint marks countries that are not on the selected scale.
        Country names appear on hover; position on the line is the reading.
      </p>
    </div>
  )
}
