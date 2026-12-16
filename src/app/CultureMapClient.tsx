'use client'

import { countries, getDatasetSummary } from '@/lib/culture-map'
import {
  CultureGuide,
  QuadrantExplorer,
  ScaleExplorer,
  SelfAssessmentForm,
} from '@/components/culture-map'

const summary = getDatasetSummary()
const completeNames = summary.completeScoreCountryIds
  .map((id) => countries[id]?.fullName ?? id)
  .join(', ')

const sections = [
  { href: '#scales', label: 'Scales' },
  { href: '#quadrants', label: 'Quadrants' },
  { href: '#guide', label: 'Culture Guide' },
  { href: '#you', label: 'Where do you sit?' },
]

export default function CultureMapClient() {
  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b-4 border-ink px-6 py-7 md:px-16">
        <a
          href="#top"
          className="font-serif text-[1.7rem] font-bold leading-none tracking-tight text-ink no-underline"
        >
          The Culture Map, Visualised
        </a>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-[0.8rem] font-semibold uppercase tracking-[0.08em]">
          {sections.map((section) => (
            <a
              key={section.href}
              href={section.href}
              className="text-ink no-underline hover:text-ink-soft"
            >
              {section.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="px-6 py-10 md:px-16">
        <p className="mb-4 max-w-[68ch] font-serif text-2xl leading-snug">
          An interactive reading of Erin Meyer&apos;s eight scales for how
          national cultures differ at work. Choose a scale, compare countries,
          then map your own team.
        </p>
        <p className="max-w-[72ch] text-sm leading-relaxed text-ink-soft">
          Positions are approximate transcriptions of published diagrams from
          Erin Meyer, <em>The Culture Map</em> (2014), for a personal
          educational tool. They are not official Culture Map data. Culture
          describes a range, not a person: personality still varies widely
          within every country.
        </p>
        <p className="mt-3 max-w-[72ch] text-sm text-ink-soft">
          Dataset: {summary.countryCount} countries across {summary.scaleCount}{' '}
          scales. Complete eight-scale coverage: {completeNames}.
        </p>
      </div>

      <section id="scales" className="border-t-2 border-ink px-6 py-12 md:px-16">
        <h2 className="mb-3 font-serif text-4xl font-bold tracking-tight">
          Scales
        </h2>
        <p className="mb-8 max-w-[68ch] text-ink-soft">
          Each scale has a scatter chart and a world map. Countries not on a
          scale are left blank on the map and are omitted from the scatter. Two
          quadrants pair scales that are easy to confuse.
        </p>
        <ScaleExplorer />
      </section>

      <section id="quadrants" className="border-t-2 border-ink px-6 py-12 md:px-16">
        <h2 className="mb-3 font-serif text-4xl font-bold tracking-tight">
          Quadrants
        </h2>
        <p className="mb-8 max-w-[68ch] text-ink-soft">
          Some scales are easy to mix up. These charts plot two at once,
          matching the paired maps in the book.
        </p>
        <QuadrantExplorer />
      </section>

      <section id="guide" className="border-t-2 border-ink px-6 py-12 md:px-16">
        <h2 className="mb-3 font-serif text-4xl font-bold tracking-tight">
          Culture Guide
        </h2>
        <p className="mb-8 max-w-[68ch] text-ink-soft">
          Select your nationality and the nationalities on your team. The
          guide will describe your relative position on each scale and plot a
          combined culture map.
        </p>
        <CultureGuide />
      </section>

      <section id="you" className="border-t-2 border-ink px-6 py-12 md:px-16">
        <h2 className="mb-3 font-serif text-4xl font-bold tracking-tight">
          Where do you sit?
        </h2>
        <p className="mb-8 max-w-[68ch] text-ink-soft">
          Optionally record where you think you personally fall on each scale.
          Responses are anonymous and stored so the dataset can grow beyond
          the book diagrams.
        </p>
        <SelfAssessmentForm />
      </section>

      <aside className="border-t-2 border-ink px-6 py-12 md:px-16">
        <p className="max-w-[68ch] text-ink-soft">
          Based on{' '}
          <a
            href="https://www.goodreads.com/en/book/show/22085568-the-culture-map"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
          >
            The Culture Map
          </a>{' '}
          by Erin Meyer. Relative position matters more than any absolute
          score: what you notice is the gap between two cultures, not where
          either sits on a universal line.
        </p>
      </aside>
    </div>
  )
}
