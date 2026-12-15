import CultureMapClient from './CultureMapClient'
import { StructuredData } from '@/components/StructuredData'
import { generateCultureMapStructuredData } from '@/lib/structured-data'

export default function CultureMapPage() {
  return (
    <>
      <StructuredData data={generateCultureMapStructuredData()} />
      <CultureMapClient />
    </>
  )
}
