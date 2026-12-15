'use client'

import { useMemo, useState } from 'react'
import { LinePath } from '@visx/shape'
import { GlyphCircle } from '@visx/glyph'
import { Group } from '@visx/group'
import { scaleLinear } from '@visx/scale'
import { useTooltip } from '@visx/tooltip'
import {
  getProfileSeries,
  MAX_VISIBLE_PROFILE_TEAMMATES,
  poleRelativeLabel,
  type CountryId,
  type ProfilePoint,
  type ProfileSeries,
} from '@/lib/culture-map'
import ChartTooltip from './ChartTooltip'
import ResponsiveChart from './ResponsiveChart'

type CountryProfileChartProps = {
  userCountryId: CountryId
  teammateIds: CountryId[]
}

type TooltipPoint = {
  series: ProfileSeries
  point: ProfilePoint
}

const margin = { top: 16, right: 20, bottom: 12, left: 118 }

function initialHidden(teammateIds: CountryId[]): Set<CountryId> {
  if (teammateIds.length <= MAX_VISIBLE_PROFILE_TEAMMATES) return new Set()
  return new Set(teammateIds.slice(MAX_VISIBLE_PROFILE_TEAMMATES))
}

function ProfilePlot({
  width,
  height,
  series,
  hiddenIds,
  hoveredCountryId,
  onHover,
}: {
  width: number
  height: number
  series: ProfileSeries[]
  hiddenIds: Set<CountryId>
  hoveredCountryId: CountryId | null
  onHover: (countryId: CountryId | null) => void
}) {
  const innerWidth = Math.max(0, width - margin.left - margin.right)
  const innerHeight = Math.max(0, height - margin.top - margin.bottom)
  const rowCount = series[0]?.points.length ?? 8
  const rowHeight = innerHeight / rowCount
  const showPoleLabels = width >= 720

  const xScale = useMemo(
    () =>
      scaleLinear<number>({
        domain: [0, 100],
        range: [0, innerWidth],
        clamp: true,
      }),
    [innerWidth]
  )

  const {
    tooltipOpen,
    tooltipLeft,
    tooltipTop,
    tooltipData,
    showTooltip,
    hideTooltip,
  } = useTooltip<TooltipPoint>()

  const visible = series.filter((item) => !hiddenIds.has(item.countryId))
  const drawOrder = [
    ...visible.filter((item) => !item.isUser),
    ...visible.filter((item) => item.isUser),
  ]
  const rows = series[0]?.points ?? []

  if (width < 10 || height < 10) return null

  function rowY(scaleIndex: number) {
    return rowHeight * scaleIndex + rowHeight / 2
  }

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
        aria-label="Country profile across eight Culture Map scales"
      >
        <rect width={width} height={height} fill="#f9fafb" rx={8} />
        <Group left={margin.left} top={margin.top}>
          {rows.map((row) => {
            const y = rowY(row.scaleIndex)
            return (
              <g key={row.scaleId}>
                <line
                  x1={0}
                  x2={innerWidth}
                  y1={y}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth={1}
                />
                <text
                  x={-12}
                  y={y + 4}
                  fontSize={11}
                  fontWeight={500}
                  fill="#111827"
                  textAnchor="end"
                >
                  {row.label}
                </text>
                {showPoleLabels && (
                  <>
                    <text
                      x={0}
                      y={y - 10}
                      fontSize={9}
                      fill="#6b7280"
                      textAnchor="start"
                    >
                      {row.leftPole}
                    </text>
                    <text
                      x={innerWidth}
                      y={y - 10}
                      fontSize={9}
                      fill="#6b7280"
                      textAnchor="end"
                    >
                      {row.rightPole}
                    </text>
                  </>
                )}
              </g>
            )
          })}

          {drawOrder.map((item) => {
            const dimmed =
              hoveredCountryId !== null && hoveredCountryId !== item.countryId
            const opacity = dimmed ? 0.22 : 1
            const scored = item.points.filter(
              (point): point is ProfilePoint & { score: number } =>
                point.score !== null
            )

            return (
              <g
                key={item.countryId}
                opacity={opacity}
                style={{ transition: 'opacity 120ms ease' }}
              >
                <LinePath<ProfilePoint>
                  data={item.points}
                  defined={(point) => point.score !== null}
                  x={(point) => xScale(point.score ?? 0) ?? 0}
                  y={(point) => rowY(point.scaleIndex)}
                  stroke={item.color}
                  strokeWidth={item.isUser ? 3 : 1.75}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {scored.map((point) => {
                  const cx = xScale(point.score) ?? 0
                  const cy = rowY(point.scaleIndex)
                  const isHovered = hoveredCountryId === item.countryId
                  const radius = item.isUser ? 6 : 4.5
                  return (
                    <g
                      key={`${item.countryId}-${point.scaleId}`}
                      transform={`translate(${cx}, ${cy})`}
                      onMouseEnter={() => {
                        onHover(item.countryId)
                        showTooltip({
                          tooltipLeft: cx + margin.left,
                          tooltipTop: cy + margin.top,
                          tooltipData: { series: item, point },
                        })
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <circle r={10} fill="transparent" />
                      <GlyphCircle
                        size={
                          isHovered
                            ? (radius + 1.5) * (radius + 1.5) * Math.PI
                            : radius * radius * Math.PI
                        }
                        fill={item.color}
                        stroke="white"
                        strokeWidth={item.isUser ? 1.5 : 1}
                      />
                    </g>
                  )
                })}
              </g>
            )
          })}
        </Group>
      </svg>
      <ChartTooltip open={tooltipOpen} left={tooltipLeft} top={tooltipTop}>
        {tooltipData && tooltipData.point.score !== null ? (
          <div>
            <div className="font-medium text-gray-900">
              {tooltipData.series.fullName}
            </div>
            <div className="text-gray-600">{tooltipData.point.label}</div>
            <div className="text-gray-600">
              {poleRelativeLabel(
                tooltipData.point.score,
                tooltipData.point.leftPole,
                tooltipData.point.rightPole
              )}
            </div>
          </div>
        ) : null}
      </ChartTooltip>
    </div>
  )
}

export default function CountryProfileChart({
  userCountryId,
  teammateIds,
}: CountryProfileChartProps) {
  const series = useMemo(
    () => getProfileSeries(userCountryId, teammateIds),
    [userCountryId, teammateIds]
  )
  const [hiddenIds, setHiddenIds] = useState<Set<CountryId>>(() =>
    initialHidden(teammateIds)
  )
  const [hoveredCountryId, setHoveredCountryId] = useState<CountryId | null>(
    null
  )

  const hiddenCount = teammateIds.filter((id) => hiddenIds.has(id)).length

  function toggleTeammate(countryId: CountryId) {
    setHiddenIds((current) => {
      const next = new Set(current)
      if (next.has(countryId)) next.delete(countryId)
      else next.add(countryId)
      return next
    })
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          Country profile
        </h3>
        <p className="text-sm text-gray-500">
          Each line is one nationality across the eight scales. Your country
          uses a thicker stroke. Click a teammate in the legend to hide their
          line. Dots are omitted where a country has no published score.
        </p>
      </div>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Country profile legend"
      >
        {series.map((item) => {
          const hidden = hiddenIds.has(item.countryId)
          return (
            <button
              key={item.countryId}
              type="button"
              aria-pressed={!hidden}
              disabled={item.isUser}
              title={
                item.isUser
                  ? 'Your nationality stays visible'
                  : hidden
                    ? `Show ${item.fullName}`
                    : `Hide ${item.fullName}`
              }
              onClick={() => {
                if (!item.isUser) toggleTeammate(item.countryId)
              }}
              onMouseEnter={() => setHoveredCountryId(item.countryId)}
              onMouseLeave={() => setHoveredCountryId(null)}
              className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-default ${
                hidden
                  ? 'border-gray-200 text-gray-400 bg-white'
                  : 'border-gray-900 text-gray-900 bg-white shadow-sm'
              }`}
            >
              <span
                className="mr-2 rounded-full"
                style={{
                  backgroundColor: item.color,
                  width: item.isUser ? 10 : 8,
                  height: item.isUser ? 10 : 8,
                  opacity: hidden ? 0.35 : 1,
                }}
                aria-hidden="true"
              />
              {item.name}
              {item.isUser && (
                <span className="ml-1.5 text-xs text-gray-400">you</span>
              )}
            </button>
          )
        })}
      </div>
      {hiddenCount > 0 && (
        <p className="text-xs text-gray-400">
          {hiddenCount} {hiddenCount === 1 ? 'line' : 'lines'} hidden. Click a
          faded name to show it.
        </p>
      )}
      <p className="sr-only">
        {series
          .map((item) => {
            const scored = item.points.filter(
              (point): point is ProfilePoint & { score: number } =>
                point.score !== null
            )
            return `${item.fullName}${item.isUser ? ' (you)' : ''}: ${scored
              .map(
                (point) =>
                  `${point.label} ${poleRelativeLabel(
                    point.score,
                    point.leftPole,
                    point.rightPole
                  )}`
              )
              .join('; ')}`
          })
          .join('. ')}
      </p>
      <ResponsiveChart minHeight={560} className="rounded-lg overflow-hidden">
        {({ width, height }) => (
          <ProfilePlot
            width={width}
            height={height}
            series={series}
            hiddenIds={hiddenIds}
            hoveredCountryId={hoveredCountryId}
            onHover={setHoveredCountryId}
          />
        )}
      </ResponsiveChart>
    </div>
  )
}
