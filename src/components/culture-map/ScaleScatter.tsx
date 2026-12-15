'use client'

import { useMemo } from 'react'
import { Circle } from '@visx/shape'
import { Group } from '@visx/group'
import { scaleLinear } from '@visx/scale'
import {
  createScoreColorScale,
  getScalePoints,
  layoutBeeswarm,
  type CountryId,
  type ScalePoles,
} from '@/lib/culture-map'

type ScaleScatterProps = {
  width: number
  height: number
  scale: ScalePoles
  hoveredCountryId: CountryId | null
  onHover: (countryId: CountryId | null) => void
}

const margin = { top: 28, right: 20, bottom: 16, left: 20 }
const radius = 6
const labelOffset = 10

export default function ScaleScatter({
  width,
  height,
  scale,
  hoveredCountryId,
  onHover,
}: ScaleScatterProps) {
  const points = useMemo(() => getScalePoints(scale.id), [scale.id])
  const colorForScore = useMemo(
    () => createScoreColorScale(scale.color),
    [scale.color]
  )
  const innerWidth = Math.max(0, width - margin.left - margin.right)
  const innerHeight = Math.max(0, height - margin.top - margin.bottom)
  const baselineY = innerHeight * 0.55

  const xScale = useMemo(
    () =>
      scaleLinear<number>({
        domain: [0, 100],
        range: [0, innerWidth],
        clamp: true,
      }),
    [innerWidth]
  )

  const packed = useMemo(
    () =>
      layoutBeeswarm(
        points.map((point) => ({ id: point.countryId, score: point.score })),
        (score) => xScale(score) ?? 0,
        radius,
        baselineY
      ),
    [points, xScale, baselineY]
  )

  const packedById = useMemo(
    () => new Map(packed.map((point) => [point.id, point])),
    [packed]
  )

  if (width < 10 || height < 10) return null

  const hoveredPoint = hoveredCountryId
    ? points.find((point) => point.countryId === hoveredCountryId)
    : undefined
  const hoveredLayout = hoveredCountryId
    ? packedById.get(hoveredCountryId)
    : undefined

  return (
    <div
      className="relative w-full h-full"
      onMouseLeave={() => onHover(null)}
    >
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`${scale.label} scatter chart`}
      >
        <rect width={width} height={height} fill="#f9fafb" rx={8} />
        <Group left={margin.left} top={margin.top}>
          <line
            x1={0}
            x2={innerWidth}
            y1={baselineY}
            y2={baselineY}
            stroke="#d1d5db"
            strokeWidth={1}
          />
          <text
            x={0}
            y={baselineY - 36}
            fontSize={11}
            fill="#4b5563"
            textAnchor="start"
          >
            {scale.leftPole}
          </text>
          <text
            x={innerWidth}
            y={baselineY - 36}
            fontSize={11}
            fill="#4b5563"
            textAnchor="end"
          >
            {scale.rightPole}
          </text>
          {points.map((point) => {
            const layout = packedById.get(point.countryId)
            if (!layout) return null
            const isHovered = point.countryId === hoveredCountryId
            return (
              <g
                key={point.countryId}
                onMouseEnter={() => onHover(point.countryId)}
                style={{ cursor: 'pointer' }}
              >
                <Circle
                  cx={layout.x}
                  cy={layout.y}
                  r={isHovered ? radius + 2 : radius}
                  fill={colorForScore(point.score)}
                  stroke={isHovered ? '#111827' : 'white'}
                  strokeWidth={isHovered ? 1.5 : 1}
                />
              </g>
            )
          })}
          {hoveredPoint && hoveredLayout && (
            <g pointerEvents="none">
              <Circle
                cx={hoveredLayout.x}
                cy={hoveredLayout.y}
                r={radius + 2}
                fill={colorForScore(hoveredPoint.score)}
                stroke="#111827"
                strokeWidth={1.5}
              />
              <text
                x={hoveredLayout.x}
                y={hoveredLayout.y - radius - labelOffset}
                fontSize={11}
                fontWeight={600}
                fill="#111827"
                textAnchor="middle"
              >
                {hoveredPoint.name}
              </text>
            </g>
          )}
        </Group>
      </svg>
    </div>
  )
}
