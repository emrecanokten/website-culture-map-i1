import countriesJson from '@/data/culture-map/countries.json'
import type { Country, CountryId } from './types'

export type { Country, CountryId }

const countries = countriesJson as Record<CountryId, Country>

function padIsoNumeric(value: string | number): string {
  return String(value).replace(/^0+/, '').padStart(3, '0')
}

const isoNumericToCountryId: Record<string, CountryId> = Object.fromEntries(
  Object.entries(countries).map(([id, country]) => [
    padIsoNumeric(country.isoNumeric),
    id,
  ])
)

const iso3ToCountryId: Record<string, CountryId> = Object.fromEntries(
  Object.entries(countries).map(([id, country]) => [country.iso3, id])
)

export function getCountry(id: CountryId): Country | undefined {
  return countries[id]
}

export function getIso3(countryId: CountryId): string | undefined {
  return countries[countryId]?.iso3
}

export function getIsoNumeric(countryId: CountryId): string | undefined {
  const numeric = countries[countryId]?.isoNumeric
  return numeric ? padIsoNumeric(numeric) : undefined
}

/** world-atlas country geometries use ISO 3166-1 numeric ids (padded or not). */
export function getCountryIdByIsoNumeric(
  isoNumeric: string | number
): CountryId | undefined {
  return isoNumericToCountryId[padIsoNumeric(isoNumeric)]
}

export function getCountryIdByIso3(iso3: string): CountryId | undefined {
  return iso3ToCountryId[iso3.toUpperCase()]
}

export function getCountryIdByGeoFeature(feature: {
  id?: string | number
  properties?: { iso_a3?: string; ISO_A3?: string; name?: string }
}): CountryId | undefined {
  if (feature.id !== undefined && feature.id !== null) {
    const fromNumeric = getCountryIdByIsoNumeric(feature.id)
    if (fromNumeric) return fromNumeric
  }

  const iso3 = feature.properties?.iso_a3 ?? feature.properties?.ISO_A3
  if (iso3) {
    const fromIso3 = getCountryIdByIso3(iso3)
    if (fromIso3) return fromIso3
  }

  return undefined
}
