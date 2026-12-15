'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { useLocalStorage } from '@/hooks'
import GuideCards from './GuideCards'
import CountryProfileChart from './CountryProfileChart'
import {
  buildGuideCards,
  compareGuideSelection,
  countries,
  countryNameForCopy,
  getMissingPublishedScales,
  getSortedCountries,
  isCountryId,
  joinCountryNames,
  sanitizeGuideSelection,
  type CountryId,
  type CultureGuideSelection,
  type GuideComparison,
  type ScalePoles,
} from '@/lib/culture-map'

const STORAGE_KEY = 'culture-map-guide-selection'

const EMPTY_SELECTION: CultureGuideSelection = {
  userCountryId: null,
  teammateIds: [],
}

function formatCountryList(ids: CountryId[]): string {
  return joinCountryNames(ids.map(countryNameForCopy))
}

function coverageLabel(missing: ScalePoles[]): string {
  if (missing.length === 0) return ''
  if (missing.length === 8) return 'not on any of the eight scales'
  const labels = missing.map((scale) => scale.label)
  if (labels.length === 1) return `not on ${labels[0]}`
  if (labels.length === 2) return `not on ${labels[0]} or ${labels[1]}`
  return `not on ${labels.slice(0, -1).join(', ')}, or ${labels[labels.length - 1]}`
}

function selectionsEqual(
  a: CultureGuideSelection,
  b: CultureGuideSelection
): boolean {
  return (
    a.userCountryId === b.userCountryId &&
    a.teammateIds.length === b.teammateIds.length &&
    a.teammateIds.every((id, index) => id === b.teammateIds[index])
  )
}

export default function CultureGuide() {
  const [storedSelection, setStoredSelection] =
    useLocalStorage<CultureGuideSelection>(STORAGE_KEY, EMPTY_SELECTION)
  const [hasMounted, setHasMounted] = useState(false)
  const [submitted, setSubmitted] = useState<CultureGuideSelection | null>(
    null
  )
  const [comparison, setComparison] = useState<GuideComparison | null>(null)
  const [teammateMenuOpen, setTeammateMenuOpen] = useState(false)
  const [teammateQuery, setTeammateQuery] = useState('')
  const teammateMenuRef = useRef<HTMLDivElement>(null)
  const teammateSearchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setHasMounted(true)
  }, [])

  useEffect(() => {
    if (!teammateMenuOpen) {
      setTeammateQuery('')
      return
    }

    teammateSearchRef.current?.focus()

    function handlePointerDown(event: MouseEvent) {
      if (!teammateMenuRef.current?.contains(event.target as Node)) {
        setTeammateMenuOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setTeammateMenuOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [teammateMenuOpen])

  const selection = hasMounted
    ? sanitizeGuideSelection(storedSelection)
    : EMPTY_SELECTION

  const allCountries = useMemo(() => getSortedCountries(), [])
  const teammateCountries = useMemo(
    () =>
      allCountries.filter((country) => country.id !== selection.userCountryId),
    [allCountries, selection.userCountryId]
  )
  const filteredTeammateCountries = useMemo(() => {
    const query = teammateQuery.trim().toLowerCase()
    if (!query) return teammateCountries
    return teammateCountries.filter((country) => {
      const haystack = `${country.fullName} ${country.name} ${country.id}`
      return haystack.toLowerCase().includes(query)
    })
  }, [teammateCountries, teammateQuery])

  const selectedIds = useMemo(() => {
    const ids: CountryId[] = []
    if (selection.userCountryId) ids.push(selection.userCountryId)
    ids.push(...selection.teammateIds)
    return ids
  }, [selection])

  const coverageNotes = useMemo(
    () =>
      selectedIds.flatMap((id) => {
        const missing = getMissingPublishedScales(id)
        if (missing.length === 0) return []
        return [
          {
            id,
            name: countries[id]?.fullName ?? id,
            missing,
          },
        ]
      }),
    [selectedIds]
  )

  const canGenerate =
    selection.userCountryId !== null && selection.teammateIds.length > 0

  function setUserCountryId(userCountryId: CountryId | null) {
    setStoredSelection((previous) =>
      sanitizeGuideSelection({
        userCountryId,
        teammateIds: previous.teammateIds,
      })
    )
  }

  function toggleTeammate(countryId: CountryId) {
    setStoredSelection((previous) => {
      const current = sanitizeGuideSelection(previous)
      const teammateIds = current.teammateIds.includes(countryId)
        ? current.teammateIds.filter((id) => id !== countryId)
        : [...current.teammateIds, countryId]
      return { ...current, teammateIds }
    })
  }

  function clearTeammates() {
    setStoredSelection((previous) => ({
      ...sanitizeGuideSelection(previous),
      teammateIds: [],
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selection.userCountryId || selection.teammateIds.length === 0) return
    setSubmitted({
      userCountryId: selection.userCountryId,
      teammateIds: [...selection.teammateIds],
    })
    setComparison(
      compareGuideSelection(selection.userCountryId, selection.teammateIds)
    )
  }

  const guideCards = comparison ? buildGuideCards(comparison) : []
  const submittedUserName = submitted?.userCountryId
    ? countryNameForCopy(submitted.userCountryId)
    : null
  const inputsMatchSubmitted =
    submitted !== null && selectionsEqual(submitted, selection)

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <label
            htmlFor="culture-guide-nationality"
            className="block text-sm font-semibold text-gray-900 mb-2"
          >
            Your nationality
          </label>
          <select
            id="culture-guide-nationality"
            value={selection.userCountryId ?? ''}
            onChange={(event) => {
              const value = event.target.value
              setUserCountryId(isCountryId(value) ? value : null)
            }}
            className="w-full max-w-md rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            <option value="">Select your nationality</option>
            {allCountries.map((country) => (
              <option key={country.id} value={country.id}>
                {country.fullName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            id="culture-guide-teammates-label"
            className="block text-sm font-semibold text-gray-900 mb-2"
          >
            Nationalities on your team
          </label>
          <p className="text-sm text-gray-500 mb-3">
            Choose at least one other country. Your own nationality is omitted
            from this list.
          </p>
          <div ref={teammateMenuRef} className="relative w-full max-w-md">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={teammateMenuOpen}
              aria-labelledby="culture-guide-teammates-label"
              onClick={() => setTeammateMenuOpen((open) => !open)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-left text-sm text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              <span
                className={
                  selection.teammateIds.length === 0
                    ? 'text-gray-500'
                    : 'truncate'
                }
              >
                {selection.teammateIds.length === 0
                  ? 'Select team nationalities'
                  : formatCountryList(selection.teammateIds)}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${
                  teammateMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {teammateMenuOpen && (
              <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
                <div className="border-b border-gray-100 p-2">
                  <label className="relative block">
                    <Search
                      className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />
                    <input
                      ref={teammateSearchRef}
                      type="search"
                      value={teammateQuery}
                      onChange={(event) => setTeammateQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') event.preventDefault()
                      }}
                      placeholder="Search countries"
                      aria-label="Search team nationalities"
                      className="w-full rounded-md border border-gray-200 bg-white py-1.5 pl-8 pr-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-0"
                    />
                  </label>
                </div>
                <ul
                  role="listbox"
                  aria-multiselectable="true"
                  aria-labelledby="culture-guide-teammates-label"
                  className="max-h-52 overflow-auto py-1"
                >
                  {filteredTeammateCountries.length === 0 ? (
                    <li className="px-3 py-2 text-sm text-gray-500">
                      No matching countries
                    </li>
                  ) : (
                    filteredTeammateCountries.map((country) => {
                      const selected = selection.teammateIds.includes(country.id)
                      return (
                        <li
                          key={country.id}
                          role="option"
                          aria-selected={selected}
                        >
                          <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-gray-900 hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleTeammate(country.id)}
                              className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-offset-0"
                            />
                            {country.fullName}
                          </label>
                        </li>
                      )
                    })
                  )}
                </ul>
              </div>
            )}
          </div>
          {selection.teammateIds.length > 0 && (
            <button
              type="button"
              onClick={clearTeammates}
              className="mt-2 text-sm text-gray-500 underline hover:text-accent"
            >
              Clear
            </button>
          )}
        </div>

        {coverageNotes.length > 0 && (
          <div
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          >
            <p className="font-medium mb-2">
              Some selected countries are missing published scores. Those
              scales will be skipped in the guide.
            </p>
            <ul className="list-disc pl-5 space-y-1">
              {coverageNotes.map((note) => (
                <li key={note.id}>
                  {note.name}: {coverageLabel(note.missing)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={!canGenerate}
            className="inline-flex items-center px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 hover:text-accent transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
          >
            Guide me through culture maps
          </button>
          {!canGenerate && (
            <p className="text-sm text-gray-500 mt-3">
              Choose your nationality and at least one other country to
              continue.
            </p>
          )}
          {canGenerate && submitted && !inputsMatchSubmitted && (
            <p className="text-sm text-gray-500 mt-3">
              Your selection has changed. Click the button again to update the
              guide.
            </p>
          )}
        </div>
      </form>

      {submitted?.userCountryId && submittedUserName && comparison && (
        <div className="space-y-6 pt-2">
          <p className="text-gray-700">
            Comparing {submittedUserName} with{' '}
            {formatCountryList(submitted.teammateIds)}.
          </p>
          <CountryProfileChart
            key={`${submitted.userCountryId}-${submitted.teammateIds.join(',')}`}
            userCountryId={submitted.userCountryId}
            teammateIds={submitted.teammateIds}
          />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Notes by scale
            </h3>
            <p className="text-sm text-gray-500">
              These notes compare published national positions, not
              individuals. Personality still varies widely within every
              country.
            </p>
          </div>
          <GuideCards cards={guideCards} />
        </div>
      )}
    </div>
  )
}
