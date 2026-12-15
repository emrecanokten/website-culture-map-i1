import templatesJson from '@/data/culture-map/guide-templates.json'
import { SCALE_COLORS } from './colors'
import { countries, getScale } from './data'
import {
  RELATION_BUCKETS,
  type GuideComparison,
  type RelationBucket,
  type ScaleRelation,
  type SkippedScale,
} from './relative-position'
import { SCALE_IDS, type CountryId, type ScaleId } from './types'

type GuideTemplates = Record<
  ScaleId,
  Record<RelationBucket, string>
>

const templates = templatesJson as GuideTemplates

const PLACEHOLDER =
  /\{(user|teamList|furthest|leftPole|rightPole)\}/g

const FURTHEST_CLAUSE = /, especially versus \{furthest\}/g

export interface GuideCopyVars {
  user: string
  teamList: string
  furthest: string
  leftPole: string
  rightPole: string
}

export interface GuideCardContent {
  scaleId: ScaleId
  label: string
  color: string
  leftPole: string
  rightPole: string
  body: string
  skipped: boolean
  omittedNote: string | null
}

const NAMES_WITH_THE = new Set(['US', 'UK', 'NL', 'PH', 'CZ'])

export function countryNameForCopy(countryId: CountryId): string {
  const name = countries[countryId]?.fullName ?? countryId
  return NAMES_WITH_THE.has(countryId) ? `the ${name}` : name
}

export function joinCountryNames(names: string[]): string {
  if (names.length === 0) return ''
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`
}

export function fillTemplate(
  template: string,
  vars: GuideCopyVars,
  includeFurthestClause: boolean
): string {
  const source = includeFurthestClause
    ? template
    : template.replace(FURTHEST_CLAUSE, '')

  const filled = source
    .replace(PLACEHOLDER, (_, key: keyof GuideCopyVars) => vars[key] ?? '')
    .replace(/\s+/g, ' ')
    .trim()

  return filled.charAt(0).toUpperCase() + filled.slice(1)
}

function copyVarsForRelation(
  relation: ScaleRelation,
  userCountryId: CountryId
): GuideCopyVars {
  return {
    user: countryNameForCopy(userCountryId),
    teamList: joinCountryNames(
      relation.teammates.map((teammate) => countryNameForCopy(teammate.countryId))
    ),
    furthest: countryNameForCopy(relation.furthest.countryId),
    leftPole: relation.leftPole,
    rightPole: relation.rightPole,
  }
}

export function copyForRelation(
  relation: ScaleRelation,
  userCountryId: CountryId
): string {
  const template = templates[relation.scaleId]?.[relation.bucket]
  const vars = copyVarsForRelation(relation, userCountryId)
  const includeFurthest = relation.teammates.length > 1

  if (!template) {
    return fillTemplate(
      'Compared with {teamList}, {user} sits toward {leftPole} versus {rightPole}.',
      vars,
      includeFurthest
    )
  }

  return fillTemplate(template, vars, includeFurthest)
}

export function copyForSkipped(
  skipped: SkippedScale,
  userCountryId: CountryId,
  teammateIds: CountryId[]
): string {
  const user = countryNameForCopy(userCountryId)
  const teamList = joinCountryNames(teammateIds.map(countryNameForCopy))

  if (skipped.reason === 'user_missing') {
    return `There is no published score for ${user} on ${skipped.label}, so this scale is omitted from the comparison.`
  }

  return `None of ${teamList} appear on ${skipped.label} in the source diagrams, so this scale is omitted.`
}

function omittedNote(relation: ScaleRelation): string | null {
  if (relation.skippedTeammateIds.length === 0) return null
  return `Compared without ${joinCountryNames(
    relation.skippedTeammateIds.map(countryNameForCopy)
  )} (no published score).`
}

export function buildGuideCards(
  comparison: GuideComparison
): GuideCardContent[] {
  const userCountryId = comparison.userCountryId

  return SCALE_IDS.map((scaleId) => {
    const scale = getScale(scaleId)
    const relation = comparison.relations.find(
      (item) => item.scaleId === scaleId
    )
    const skipped = comparison.skipped.find((item) => item.scaleId === scaleId)

    if (relation) {
      return {
        scaleId,
        label: relation.label,
        color: scale?.color ?? SCALE_COLORS[scaleId],
        leftPole: relation.leftPole,
        rightPole: relation.rightPole,
        body: copyForRelation(relation, userCountryId),
        skipped: false,
        omittedNote: omittedNote(relation),
      }
    }

    return {
      scaleId,
      label: skipped?.label ?? scale?.label ?? scaleId,
      color: scale?.color ?? SCALE_COLORS[scaleId],
      leftPole: scale?.leftPole ?? '',
      rightPole: scale?.rightPole ?? '',
      body: skipped
        ? copyForSkipped(skipped, userCountryId, comparison.teammateIds)
        : `No comparison is available for this scale.`,
      skipped: true,
      omittedNote: null,
    }
  })
}

export function assertGuideTemplatesComplete(): string[] {
  const missing: string[] = []
  for (const scaleId of SCALE_IDS) {
    for (const bucket of RELATION_BUCKETS) {
      if (!templates[scaleId]?.[bucket]) {
        missing.push(`${scaleId}.${bucket}`)
      }
    }
  }
  return missing
}
