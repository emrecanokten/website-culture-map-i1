'use client'

import { useCallback, useMemo } from 'react'
import { Mercator } from '@visx/geo'
import { useTooltip } from '@visx/tooltip'
import {
  MISSING_COUNTRY_FILL,
  createScoreColorScale,
  countries,
  getPublishedScore,
  poleRelativeLabel,
  worldFeatureCountryId,
  worldFeatureName,
  worldFeatures,
  type CountryId,
  type ScalePoles,
} from '@/lib/culture-map'
import ChartTooltip from './ChartTooltip'

type ScaleMapProps = {
  width: number
  height: number
  scale: ScalePoles
  hoveredCountryId: CountryId | null
  onHover: (countryId: CountryId | null) => void
}

type MapTooltip = {
  title: string
  detail: string
}

export default function ScaleMap({
  width,
  height,
  scale,
  hoveredCountryId,
  onHover,
}: ScaleMapProps) {
  const colorForScore = useMemo(
    () => createScoreColorScale(scale.color),
    [scale.color]
  )
  const {
    tooltipOpen,
    tooltipLeft,
    tooltipTop,
    tooltipData,
    showTooltip,
    hideTooltip,
  } = useTooltip<MapTooltip>()

  const hide = useCallback(() => {
    hideTooltip()
    onHover(null)
  }, [hideTooltip, onHover])

  if (width < 10 || height < 10) return null

  const centerX = width / 2
  const centerY = height / 2
  const projectionScale = (width / 640) * 100

  return (
    <div className="relative w-full h-full" onMouseLeave={hide}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`${scale.label} world map`}
      >
        <rect width={width} height={height} fill="#f9fafb" rx={8} />
        <Mercator
          data={worldFeatures}
          scale={projectionScale}
          translate={[centerX, centerY + height * 0.08]}
        >
          {(mercator) => {
            const features = mercator.features
            const hovered = features.filter(({ feature }) => {
              const countryId = worldFeatureCountryId(feature)
              return countryId !== undefined && countryId === hoveredCountryId
            })
            const rest = features.filter(({ feature }) => {
              const countryId = worldFeatureCountryId(feature)
              return !(countryId !== undefined && countryId === hoveredCountryId)
            })

            const renderPath = (
              { feature, path }: (typeof features)[number],
              key: string
            ) => {
              if (!path) return null
              const countryId = worldFeatureCountryId(feature)
              const score =
                countryId !== undefined
                  ? getPublishedScore(countryId, scale.id)
                  : undefined
              const hasScore = score !== undefined
              const isHovered =
                countryId !== undefined && countryId === hoveredCountryId
              const fill = hasScore ? colorForScore(score) : MISSING_COUNTRY_FILL
              const title = countryId
                ? countries[countryId]?.fullName ?? worldFeatureName(feature)
                : worldFeatureName(feature)
              const detail = hasScore
                ? poleRelativeLabel(score, scale.leftPole, scale.rightPole)
                : 'Not on this scale'

              return (
                <path
                  key={key}
                  d={path}
                  fill={fill}
                  stroke={isHovered ? scale.color : '#ffffff'}
                  strokeWidth={isHovered ? 1.5 : 0.4}
                  style={{ cursor: hasScore ? 'pointer' : 'default' }}
                    onMouseEnter={(event) => {
                    if (countryId && hasScore) onHover(countryId)
                    else onHover(null)
                    const owner = event.currentTarget.ownerSVGElement
                    const ctm = owner?.getScreenCTM()
                    if (!owner || !ctm) return
                    const svgPoint = owner.createSVGPoint()
                    svgPoint.x = event.clientX
                    svgPoint.y = event.clientY
                    const local = svgPoint.matrixTransform(ctm.inverse())
                    showTooltip({
                      tooltipLeft: local.x,
                      tooltipTop: local.y,
                      tooltipData: { title, detail },
                    })
                  }}
                  onMouseMove={(event) => {
                    const owner = event.currentTarget.ownerSVGElement
                    const ctm = owner?.getScreenCTM()
                    if (!owner || !ctm) return
                    const svgPoint = owner.createSVGPoint()
                    svgPoint.x = event.clientX
                    svgPoint.y = event.clientY
                    const local = svgPoint.matrixTransform(ctm.inverse())
                    showTooltip({
                      tooltipLeft: local.x,
                      tooltipTop: local.y,
                      tooltipData: { title, detail },
                    })
                  }}
                />
              )
            }

            return (
              <g>
                {rest.map((item, index) =>
                  renderPath(item, `rest-${String(item.feature.id)}-${index}`)
                )}
                {hovered.map((item, index) =>
                  renderPath(
                    item,
                    `hovered-${String(item.feature.id)}-${index}`
                  )
                )}
              </g>
            )
          }}
        </Mercator>
      </svg>
      <ChartTooltip open={tooltipOpen} left={tooltipLeft} top={tooltipTop}>
        {tooltipData ? (
          <div>
            <div className="font-medium text-gray-900">{tooltipData.title}</div>
            <div className="text-gray-600">{tooltipData.detail}</div>
          </div>
        ) : null}
      </ChartTooltip>
    </div>
  )
}
