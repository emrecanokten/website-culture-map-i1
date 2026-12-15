import {
  countries,
  getPublishedScore,
  getScale,
  isCountryId,
} from './data'
import { SCALE_IDS, type CountryId, type ScaleId } from './types'

/** |u − m| below this counts as aligned with the team mean. */
export const ALIGNED_GAP = 12

/** |u − m| at or above this counts as a large gap toward a pole. */
export const MUCH_GAP = 30

export const RELATION_BUCKETS = [
  'aligned',
  'somewhat_left',
  'somewhat_right',
  'much_left',
  'much_right',
] as const

export type RelationBucket = (typeof RELATION_BUCKETS)[number]

export type SkipReason = 'user_missing' | 'team_missing'

export interface ScoredCountry {
  countryId: CountryId
  name: string
  fullName: string
  score: number
}

export interface ScaleRelation {
  scaleId: ScaleId
  label: string
  leftPole: string
  rightPole: string
  bucket: RelationBucket
  userScore: number
  teamMean: number
  /** Signed gap: user score minus team mean. Negative = closer to the left pole. */
  gap: number
  nearest: ScoredCountry
  furthest: ScoredCountry
  teammates: ScoredCountry[]
  skippedTeammateIds: CountryId[]
}

export interface SkippedScale {
  scaleId: ScaleId
  label: string
  reason: SkipReason
  skippedTeammateIds: CountryId[]
}

export interface GuideComparison {
  userCountryId: CountryId
  teammateIds: CountryId[]
  relations: ScaleRelation[]
  skipped: SkippedScale[]
}

export function bucketFromGap(gap: number): RelationBucket {
  const absGap = Math.abs(gap)
  if (absGap < ALIGNED_GAP) return 'aligned'

  const towardLeft = gap < 0
  if (absGap >= MUCH_GAP) return towardLeft ? 'much_left' : 'much_right'
  return towardLeft ? 'somewhat_left' : 'somewhat_right'
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function scoredCountry(
  countryId: CountryId,
  score: number
): ScoredCountry | null {
  const country = countries[countryId]
  if (!country) return null
  return {
    countryId,
    name: country.name,
    fullName: country.fullName,
    score,
  }
}

function uniqueTeammates(
  userCountryId: CountryId,
  teammateIds: CountryId[]
): CountryId[] {
  return [
    ...new Set(
      teammateIds.filter(
        (id) => isCountryId(id) && id !== userCountryId
      )
    ),
  ]
}

function pickByDistance(
  teammates: ScoredCountry[],
  userScore: number,
  prefer: 'nearest' | 'furthest'
): ScoredCountry {
  const ranked = [...teammates].sort((a, b) => {
    const da = Math.abs(a.score - userScore)
    const db = Math.abs(b.score - userScore)
    if (da !== db) return prefer === 'nearest' ? da - db : db - da
    return a.fullName.localeCompare(b.fullName)
  })
  return ranked[0]
}

export function compareScale(
  scaleId: ScaleId,
  userCountryId: CountryId,
  teammateIds: CountryId[]
): ScaleRelation | SkippedScale {
  const scale = getScale(scaleId)
  const label = scale?.label ?? scaleId
  const leftPole = scale?.leftPole ?? ''
  const rightPole = scale?.rightPole ?? ''
  const ids = uniqueTeammates(userCountryId, teammateIds)

  const userScore = getPublishedScore(userCountryId, scaleId)
  const teammates = ids.flatMap((id) => {
    const score = getPublishedScore(id, scaleId)
    if (score === undefined) return []
    const country = scoredCountry(id, score)
    return country ? [country] : []
  })
  const skippedTeammateIds = ids.filter(
    (id) => getPublishedScore(id, scaleId) === undefined
  )

  if (userScore === undefined) {
    return { scaleId, label, reason: 'user_missing', skippedTeammateIds }
  }
  if (teammates.length === 0) {
    return { scaleId, label, reason: 'team_missing', skippedTeammateIds }
  }

  const teamMean = mean(teammates.map((teammate) => teammate.score))
  const gap = userScore - teamMean

  return {
    scaleId,
    label,
    leftPole,
    rightPole,
    bucket: bucketFromGap(gap),
    userScore,
    teamMean,
    gap,
    nearest: pickByDistance(teammates, userScore, 'nearest'),
    furthest: pickByDistance(teammates, userScore, 'furthest'),
    teammates,
    skippedTeammateIds,
  }
}

function isSkippedScale(
  result: ScaleRelation | SkippedScale
): result is SkippedScale {
  return 'reason' in result
}

export function compareGuideSelection(
  userCountryId: CountryId,
  teammateIds: CountryId[]
): GuideComparison {
  const ids = uniqueTeammates(userCountryId, teammateIds)
  const relations: ScaleRelation[] = []
  const skipped: SkippedScale[] = []

  for (const scaleId of SCALE_IDS) {
    const result = compareScale(scaleId, userCountryId, ids)
    if (isSkippedScale(result)) skipped.push(result)
    else relations.push(result)
  }

  return {
    userCountryId,
    teammateIds: ids,
    relations,
    skipped,
  }
}
