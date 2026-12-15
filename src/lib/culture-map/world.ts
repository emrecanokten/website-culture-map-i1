import { feature } from 'topojson-client'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import type { GeometryCollection, Topology } from 'topojson-specification'
import topology from 'world-atlas/countries-110m.json'
import { getCountryIdByIsoNumeric } from './iso'
import type { CountryId } from './types'

type CountryProperties = { name: string }

type WorldTopology = Topology<{
  countries: GeometryCollection<CountryProperties>
}>

/** Antarctica distorts Mercator and has no Culture Map score. */
export const ANTARCTICA_ISO_NUMERIC = '010'

const worldTopology = topology as unknown as WorldTopology

const collection = feature(
  worldTopology,
  worldTopology.objects.countries
) as FeatureCollection<Geometry, CountryProperties>

export type WorldFeature = Feature<Geometry, CountryProperties>

export const worldFeatures: WorldFeature[] = collection.features.filter(
  (item) => String(item.id).padStart(3, '0') !== ANTARCTICA_ISO_NUMERIC
)

export function worldFeatureCountryId(
  worldFeature: WorldFeature
): CountryId | undefined {
  if (worldFeature.id === undefined || worldFeature.id === null) return undefined
  return getCountryIdByIsoNumeric(worldFeature.id)
}

export function worldFeatureName(worldFeature: WorldFeature): string {
  return worldFeature.properties?.name ?? 'Unknown'
}
