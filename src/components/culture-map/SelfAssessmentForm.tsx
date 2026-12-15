'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  defaultSelfAssessmentScores,
  getSortedCountries,
  isCountryId,
  scales,
  toCultureMapResponseRow,
  type CountryId,
  type ScaleId,
  type SelfAssessmentScores,
} from '@/lib/culture-map'

const STORAGE_KEY = 'culture-map-self-assessment-submitted'

function readSubmittedFlag(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function writeSubmittedFlag() {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // Private mode can block sessionStorage; the in-memory flag still stops a second click.
  }
}

export default function SelfAssessmentForm() {
  const countries = useMemo(() => getSortedCountries(), [])
  const [hasMounted, setHasMounted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [nationality, setNationality] = useState<CountryId | ''>('')
  const [scores, setScores] = useState<SelfAssessmentScores>(
    defaultSelfAssessmentScores
  )
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setSubmitted(readSubmittedFlag())
    setHasMounted(true)
  }, [])

  function setScore(scaleId: ScaleId, value: number) {
    setScores((previous) => ({ ...previous, [scaleId]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isCountryId(nationality) || isSaving || submitted) return

    setIsSaving(true)
    setError(null)

    try {
      const response = await fetch('/api/culture-map/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          toCultureMapResponseRow({ nationality, scores })
        ),
      })
      const payload = (await response.json().catch(() => null)) as {
        error?: string
        success?: boolean
      } | null

      if (!response.ok || !payload?.success) {
        setError(
          payload?.error ||
            'Could not save your response. Please try again.'
        )
        return
      }

      writeSubmittedFlag()
      setSubmitted(true)
    } catch {
      setError('Could not save your response. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  if (!hasMounted) {
    return (
      <div
        className="rounded-lg border border-gray-100 bg-gray-50 min-h-[120px]"
        aria-hidden="true"
      />
    )
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-lg border border-gray-100 bg-gray-50 px-5 py-6"
      >
        <p className="text-gray-900 font-medium">Thank you.</p>
        <p className="text-sm text-gray-600 mt-2">
          Your self-assessment is saved anonymously. This tab will not submit
          another response.
        </p>
      </div>
    )
  }

  const canSubmit = isCountryId(nationality) && !isSaving

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <p className="text-sm text-gray-500">
        This is where you think you sit, not the book&apos;s national score.
        Answers are stored anonymously.
      </p>

      <div>
        <label
          htmlFor="self-assessment-nationality"
          className="block text-sm font-semibold text-gray-900 mb-2"
        >
          Your nationality
        </label>
        <select
          id="self-assessment-nationality"
          value={nationality}
          onChange={(event) => {
            const value = event.target.value
            setNationality(isCountryId(value) ? value : '')
          }}
          required
          className="w-full max-w-md rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          <option value="">Select your nationality</option>
          {countries.map((country) => (
            <option key={country.id} value={country.id}>
              {country.fullName}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-6">
        {scales.map((scale) => {
          const value = scores[scale.id]
          const inputId = `self-assessment-${scale.id}`
          return (
            <div key={scale.id}>
              <div className="flex items-baseline justify-between gap-3 mb-2">
                <label
                  htmlFor={inputId}
                  className="text-sm font-semibold text-gray-900"
                >
                  {scale.label}
                </label>
                <span className="text-sm tabular-nums text-gray-500">
                  {value}
                </span>
              </div>
              <input
                id={inputId}
                type="range"
                min={0}
                max={10}
                step={1}
                value={value}
                onChange={(event) =>
                  setScore(scale.id, Number(event.target.value))
                }
                aria-valuemin={0}
                aria-valuemax={10}
                aria-valuenow={value}
                aria-valuetext={`${value} of 10, between ${scale.leftPole} and ${scale.rightPole}`}
                className="w-full h-2 cursor-pointer"
                style={{ accentColor: scale.color }}
              />
              <div className="flex justify-between gap-4 mt-1.5 text-xs text-gray-500">
                <span>{scale.leftPole}</span>
                <span className="text-right">{scale.rightPole}</span>
              </div>
            </div>
          )
        })}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 hover:text-accent transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
        >
          {isSaving ? 'Saving…' : 'Submit'}
        </button>
        {!isCountryId(nationality) && (
          <p className="text-sm text-gray-500 mt-3">
            Choose your nationality to submit.
          </p>
        )}
      </div>
    </form>
  )
}
