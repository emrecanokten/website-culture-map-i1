import type { ScaleId } from './types'

export const MISSING_COUNTRY_FILL = '#d7c4ae'

export const SCALE_COLORS: Record<ScaleId, string> = {
  communicating: '#0F766E',
  evaluating: '#B45309',
  persuading: '#6D28D9',
  leading: '#3730A3',
  deciding: '#047857',
  trusting: '#BE123C',
  disagreeing: '#B91C1C',
  scheduling: '#0369A1',
}

/** User line on the country-profile chart. Red, matching the book-style USA line. */
export const PROFILE_USER_COLOR = '#DC2626'

/** Teammate lines, in selection order. First three match Germany / Japan / China on the reference. */
export const PROFILE_TEAM_COLORS = [
  '#7C3AED',
  '#CA8A04',
  '#059669',
  '#0284C7',
  '#D97706',
  '#4F46E5',
  '#DB2777',
]

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalised = hex.replace('#', '')
  const value = parseInt(normalised, 16)
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  }
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (channel: number) =>
    Math.round(Math.min(255, Math.max(0, channel)))
      .toString(16)
      .padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export function mixHex(hex: string, other: string, amount: number): string {
  const from = hexToRgb(hex)
  const to = hexToRgb(other)
  const t = Math.min(1, Math.max(0, amount))
  return rgbToHex(
    from.r + (to.r - from.r) * t,
    from.g + (to.g - from.g) * t,
    from.b + (to.b - from.b) * t
  )
}

/** Single-hue map gradient from a pale tint to the scale colour. */
export function scaleGradient(hex: string, steps = 5): string[] {
  const count = Math.max(2, steps)
  return Array.from({ length: count }, (_, index) =>
    mixHex('#FFFFFF', hex, (index + 1) / count)
  )
}

export function colorForScale(scaleId: ScaleId): string {
  return SCALE_COLORS[scaleId]
}

/**
 * Single-hue fill for a 0–100 score. Floor tint stays darker than
 * MISSING_COUNTRY_FILL so scored countries never look like “not on this scale”.
 */
export function scoreFill(hex: string, score: number): string {
  const clamped = Math.min(100, Math.max(0, score))
  const t = 0.34 + (clamped / 100) * 0.66
  return mixHex('#FFFFFF', hex, t)
}

export function createScoreColorScale(hex: string): (score: number) => string {
  return (score: number) => scoreFill(hex, score)
}
