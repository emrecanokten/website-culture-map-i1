export const SCALE_IDS = [
  'communicating',
  'evaluating',
  'persuading',
  'leading',
  'deciding',
  'trusting',
  'disagreeing',
  'scheduling',
] as const

export type ScaleId = (typeof SCALE_IDS)[number]

export const EXTRA_SCORE_IDS = ['emotionalExpressiveness'] as const

export type ExtraScoreId = (typeof EXTRA_SCORE_IDS)[number]

export type ScoreId = ScaleId | ExtraScoreId

export type CountryId = string

export interface Country {
  name: string
  fullName: string
  iso3: string
  isoNumeric: string
}

export interface ScalePoles {
  id: ScaleId
  label: string
  leftPole: string
  rightPole: string
  leftDefinition: string
  rightDefinition: string
  color: string
  sourceImage: string
}

export type CountryScores = Partial<Record<ScoreId, number>>

export interface QuadrantAxis {
  scoreId: ScoreId
  inverted: boolean
  lowLabel: string
  highLabel: string
}

export interface Quadrant {
  id: string
  title: string
  sourceImage: string
  x: QuadrantAxis
  y: QuadrantAxis
}

export interface DatasetSummary {
  countryCount: number
  scaleCount: number
  completeScoreCountryIds: CountryId[]
}

export interface CultureGuideSelection {
  userCountryId: CountryId | null
  teammateIds: CountryId[]
}

export interface CountryOption {
  id: CountryId
  name: string
  fullName: string
}
