import countriesJson from '@/data/culture-map/countries.json'
import quadrantsJson from '@/data/culture-map/quadrants.json'
import scalesJson from '@/data/culture-map/scales.json'
import scoresJson from '@/data/culture-map/scores.json'
import {
  SCALE_IDS,
  type Country,
  type CountryId,
  type CountryOption,
  type CountryScores,
  type CultureGuideSelection,
  type DatasetSummary,
  type Quadrant,
  type ScaleId,
  type ScalePoles,
  type ScoreId,
} from './types'
import { PROFILE_TEAM_COLORS, PROFILE_USER_COLOR } from './colors'

export const countries = countriesJson as Record<CountryId, Country>
export const scales = scalesJson as ScalePoles[]
export const scores = scoresJson as Record<CountryId, CountryScores>
export const quadrants = quadrantsJson as Quadrant[]

/** Scores taken from a quadrant diagram because the country is absent from that scale PNG. */
export const INFERRED_SCORES: Partial<Record<CountryId, ScoreId[]>> = {
  IL: ['communicating'],
  GR: ['disagreeing'],
  PH: ['disagreeing'],
  TH: ['communicating'],
  KR: ['disagreeing'],
}

export function isInferredScore(
  countryId: CountryId,
  scoreId: ScoreId
): boolean {
  return INFERRED_SCORES[countryId]?.includes(scoreId) ?? false
}

export const countryIds = Object.keys(countries) as CountryId[]

export function getScale(scaleId: ScaleId): ScalePoles | undefined {
  return scales.find((scale) => scale.id === scaleId)
}

export function getScore(
  countryId: CountryId,
  scoreId: ScoreId
): number | undefined {
  const value = scores[countryId]?.[scoreId]
  return typeof value === 'number' ? value : undefined
}

export function hasScore(countryId: CountryId, scoreId: ScoreId): boolean {
  return getScore(countryId, scoreId) !== undefined
}

/** Score as it appears on the scale PNG: inferred quadrant-only values are omitted. */
export function getPublishedScore(
  countryId: CountryId,
  scoreId: ScoreId
): number | undefined {
  if (isInferredScore(countryId, scoreId)) return undefined
  return getScore(countryId, scoreId)
}

export function getCountriesWithScore(scoreId: ScoreId): CountryId[] {
  return countryIds.filter((id) => hasScore(id, scoreId))
}

export function hasCompleteScaleScores(countryId: CountryId): boolean {
  return SCALE_IDS.every((scaleId) => hasScore(countryId, scaleId))
}

export function getCountriesWithCompleteScaleScores(): CountryId[] {
  return countryIds.filter(hasCompleteScaleScores)
}

export function isCountryId(id: string): id is CountryId {
  return id in countries
}

export function getSortedCountries(): CountryOption[] {
  return countryIds
    .map((id) => {
      const country = countries[id]
      return {
        id,
        name: country.name,
        fullName: country.fullName,
      }
    })
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
}

/** Published (non-inferred) scale scores only — used by the Culture Guide. */
export function getMissingPublishedScales(countryId: CountryId): ScalePoles[] {
  return SCALE_IDS.flatMap((scaleId) => {
    if (getPublishedScore(countryId, scaleId) !== undefined) return []
    const scale = getScale(scaleId)
    return scale ? [scale] : []
  })
}

export function sanitizeGuideSelection(
  value: unknown
): CultureGuideSelection {
  if (!value || typeof value !== 'object') {
    return { userCountryId: null, teammateIds: [] }
  }

  const record = value as Partial<CultureGuideSelection>
  const rawUser = record.userCountryId
  const userCountryId =
    typeof rawUser === 'string' && isCountryId(rawUser) ? rawUser : null

  const rawTeammates = Array.isArray(record.teammateIds)
    ? record.teammateIds
    : []
  const teammateIds = [
    ...new Set(
      rawTeammates.filter(
        (id): id is CountryId =>
          typeof id === 'string' && isCountryId(id) && id !== userCountryId
      )
    ),
  ]

  return { userCountryId, teammateIds }
}

export const MAX_VISIBLE_PROFILE_TEAMMATES = 5

export interface ProfilePoint {
  scaleId: ScaleId
  scaleIndex: number
  label: string
  leftPole: string
  rightPole: string
  score: number | null
}

export interface ProfileSeries {
  countryId: CountryId
  name: string
  fullName: string
  isUser: boolean
  color: string
  points: ProfilePoint[]
}

export function getProfileSeries(
  userCountryId: CountryId,
  teammateIds: CountryId[]
): ProfileSeries[] {
  const uniqueTeammates = [
    ...new Set(teammateIds.filter((id) => id !== userCountryId && isCountryId(id))),
  ]
  const orderedIds = [userCountryId, ...uniqueTeammates]

  return orderedIds.flatMap((countryId, index) => {
    const country = countries[countryId]
    if (!country) return []

    const points: ProfilePoint[] = SCALE_IDS.map((scaleId, scaleIndex) => {
      const scale = getScale(scaleId)
      return {
        scaleId,
        scaleIndex,
        label: scale?.label ?? scaleId,
        leftPole: scale?.leftPole ?? '',
        rightPole: scale?.rightPole ?? '',
        score: getPublishedScore(countryId, scaleId) ?? null,
      }
    })

    return [
      {
        countryId,
        name: country.name,
        fullName: country.fullName,
        isUser: countryId === userCountryId,
        color:
          index === 0
            ? PROFILE_USER_COLOR
            : PROFILE_TEAM_COLORS[(index - 1) % PROFILE_TEAM_COLORS.length],
        points,
      },
    ]
  })
}

export interface ScalePoint {
  countryId: CountryId
  name: string
  fullName: string
  score: number
}

export function getScalePoints(scaleId: ScaleId): ScalePoint[] {
  return getCountriesWithScore(scaleId)
    .map((countryId) => {
      const country = countries[countryId]
      const score = getPublishedScore(countryId, scaleId)
      if (!country || score === undefined) return null
      return {
        countryId,
        name: country.name,
        fullName: country.fullName,
        score,
      }
    })
    .filter((point): point is ScalePoint => point !== null)
    .sort((a, b) => a.score - b.score || a.name.localeCompare(b.name))
}

export function getDatasetSummary(): DatasetSummary {
  const completeScoreCountryIds = getCountriesWithCompleteScaleScores()
  return {
    countryCount: countryIds.length,
    scaleCount: SCALE_IDS.length,
    completeScoreCountryIds,
  }
}

export function axisPlotValue(score: number, inverted: boolean): number {
  return inverted ? 100 - score : score
}

export interface QuadrantPoint {
  countryId: CountryId
  name: string
  fullName: string
  xScore: number
  yScore: number
  plotX: number
  plotY: number
}

export function getQuadrant(quadrantId: string): Quadrant | undefined {
  return quadrants.find((quadrant) => quadrant.id === quadrantId)
}

export function getQuadrantPoints(quadrant: Quadrant): QuadrantPoint[] {
  return countryIds.flatMap((countryId) => {
    const country = countries[countryId]
    const xScore = getScore(countryId, quadrant.x.scoreId)
    const yScore = getScore(countryId, quadrant.y.scoreId)
    if (!country || xScore === undefined || yScore === undefined) return []

    return [
      {
        countryId,
        name: country.name,
        fullName: country.fullName,
        xScore,
        yScore,
        plotX: axisPlotValue(xScore, quadrant.x.inverted),
        plotY: axisPlotValue(yScore, quadrant.y.inverted),
      },
    ]
  })
}

export function getAxisPoles(axis: Quadrant['x']): {
  left: string
  right: string
} {
  if (axis.scoreId !== 'emotionalExpressiveness') {
    const scale = getScale(axis.scoreId)
    if (scale) return { left: scale.leftPole, right: scale.rightPole }
  }

  return { left: axis.lowLabel, right: axis.highLabel }
}
