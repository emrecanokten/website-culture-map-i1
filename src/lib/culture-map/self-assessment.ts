import { SCALE_IDS, type CountryId, type ScaleId } from './types'
import { isCountryId } from './data'

export const DEFAULT_SELF_ASSESSMENT_SCORE = 5

export type SelfAssessmentScores = Record<ScaleId, number>

export function defaultSelfAssessmentScores(): SelfAssessmentScores {
  return Object.fromEntries(
    SCALE_IDS.map((scaleId) => [scaleId, DEFAULT_SELF_ASSESSMENT_SCORE])
  ) as SelfAssessmentScores
}

export interface SelfAssessmentPayload {
  nationality: CountryId
  scores: SelfAssessmentScores
}

function parseScaleScore(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value)) return null
  if (value < 0 || value > 10) return null
  return value
}

export function parseSelfAssessmentBody(
  body: unknown
): SelfAssessmentPayload | { error: string } {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' }
  }

  const record = body as Record<string, unknown>
  const nationality = record.nationality

  if (typeof nationality !== 'string' || !isCountryId(nationality)) {
    return { error: 'Choose a nationality from the list.' }
  }

  const scores = {} as SelfAssessmentScores
  for (const scaleId of SCALE_IDS) {
    const score = parseScaleScore(record[scaleId])
    if (score === null) {
      return { error: `Each scale must be an integer from 0 to 10.` }
    }
    scores[scaleId] = score
  }

  return { nationality, scores }
}

export function toCultureMapResponseRow(payload: SelfAssessmentPayload) {
  return {
    nationality: payload.nationality,
    ...payload.scores,
  }
}
