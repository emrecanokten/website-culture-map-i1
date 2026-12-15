'use client'

import { useMemo } from 'react'
import { Circle } from '@visx/shape'
import { Group } from '@visx/group'
import { scaleLinear } from '@visx/scale'
import { useTooltip } from '@visx/tooltip'
import {
  getAxisPoles,
  getQuadrantPoints,
  poleRelativeLabel,
  type CountryId,
  type Quadrant,
} from '@/lib/culture-map'
import ChartTooltip from './ChartTooltip'

type QuadrantChartProps = {
  width: number
  height: number
  quadrant: Quadrant
  hoveredCountryId: CountryId | null
  onHover: (countryId: CountryId | null) => void
}

const margin = { top: 36, right: 72, bottom: 56, left: 16 }
const radius = 5.5

export default function QuadrantChart({
  width,
  height,
  quadrant,
  hoveredCountryId,
  onHover,
}: QuadrantChartProps) {
  const points = useMemo(() => getQuadrantPoints(quadrant), [quadrant])
  const xPoles = getAxisPoles(quadrant.x)
  const yPoles = getAxisPoles(quadrant.y)
  const innerWidth = Math.max(0, width - margin.left - margin.right)
  const innerHeight = Math.max(0, height - margin.top - margin.bottom)
  const showLabels = width >= 640

  const xScale = useMemo(
    () =>
      scaleLinear<number>({
        domain: [0, 100],
        range: [0, innerWidth],
        clamp: true,
      }),
    [innerWidth]
  )
  const yScale = useMemo(
    () =>
      scaleLinear<number>({
        domain: [0, 100],
        range: [innerHeight, 0],
        clamp: true,
      }),
    [innerHeight]
  )

  const {
    tooltipOpen,
    tooltipLeft,
    tooltipTop,
    tooltipData,
    showTooltip,
    hideTooltip,
  } = useTooltip<(typeof points)[number]>()

  if (width < 10 || height < 10) return null

  const midX = xScale(50) ?? innerWidth / 2
  const midY = yScale(50) ?? innerHeight / 2
  const hoveredPoint = hoveredCountryId
    ? points.find((point) => point.countryId === hoveredCountryId)
    : undefined

  return (
    <div
      className="relative w-full h-full"
      onMouseLeave={() => {
        hideTooltip()
        onHover(null)
      }}
    >
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={quadrant.title}
      >
        <rect width={width} height={height} fill="#f9fafb" rx={8} />
        <Group left={margin.left} top={margin.top}>
          <line
            x1={0}
            x2={innerWidth}
            y1={midY}
            y2={midY}
            stroke="#d1d5db"
            strokeWidth={1}
          />
          <line
            x1={midX}
            x2={midX}
            y1={0}
            y2={innerHeight}
            stroke="#d1d5db"
            strokeWidth={1}
          />
          <text
            x={innerWidth / 2}
            y={-14}
            textAnchor="middle"
            fontSize={11}
            fill="#4b5563"
          >
            {quadrant.y.highLabel}
          </text>
          <text
            x={innerWidth / 2}
            y={innerHeight + 18}
            textAnchor="middle"
            fontSize={11}
            fill="#4b5563"
          >
            {quadrant.y.lowLabel}
          </text>
          <text
            x={0}
            y={innerHeight + 38}
            textAnchor="start"
            fontSize={11}
            fill="#4b5563"
          >
            {quadrant.x.lowLabel}
          </text>
          <text
            x={innerWidth}
            y={innerHeight + 38}
            textAnchor="end"
            fontSize={11}
            fill="#4b5563"
          >
            {quadrant.x.highLabel}
          </text>
          {points.map((point) => {
            const cx = xScale(point.plotX) ?? 0
            const cy = yScale(point.plotY) ?? 0
            const isHovered = point.countryId === hoveredCountryId
            return (
              <g
                key={point.countryId}
                onMouseEnter={() => {
                  onHover(point.countryId)
                  showTooltip({
                    tooltipLeft: cx + margin.left,
                    tooltipTop: cy + margin.top,
                    tooltipData: point,
                  })
                }}
                style={{ cursor: 'pointer' }}
              >
                <Circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? radius + 2 : radius}
                  fill={isHovered ? '#111827' : '#4b5563'}
                  stroke="white"
                  strokeWidth={1}
                />
                {(showLabels || isHovered) && (
                  <text
                    x={cx + radius + 4}
                    y={cy + 3}
                    fontSize={isHovered ? 11 : 10}
                    fontWeight={isHovered ? 600 : 400}
                    fill={isHovered ? '#111827' : '#374151'}
                  >
                    {point.name}
                  </text>
                )}
              </g>
            )
          })}
          {hoveredPoint && (
            <g pointerEvents="none">
              <Circle
                cx={xScale(hoveredPoint.plotX) ?? 0}
                cy={yScale(hoveredPoint.plotY) ?? 0}
                r={radius + 2}
                fill="#111827"
                stroke="white"
                strokeWidth={1}
              />
              <text
                x={(xScale(hoveredPoint.plotX) ?? 0) + radius + 4}
                y={(yScale(hoveredPoint.plotY) ?? 0) + 3}
                fontSize={11}
                fontWeight={600}
                fill="#111827"
              >
                {hoveredPoint.name}
              </text>
            </g>
          )}
        </Group>
      </svg>
      <ChartTooltip open={tooltipOpen} left={tooltipLeft} top={tooltipTop}>
        {tooltipData ? (
          <div>
            <div className="font-medium text-gray-900">
              {tooltipData.fullName}
            </div>
            <div className="text-gray-600">
              {poleRelativeLabel(
                tooltipData.yScore,
                yPoles.left,
                yPoles.right
              )}
            </div>
            <div className="text-gray-600">
              {poleRelativeLabel(
                tooltipData.xScore,
                xPoles.left,
                xPoles.right
              )}
            </div>
          </div>
        ) : null}
      </ChartTooltip>
    </div>
  )
}
