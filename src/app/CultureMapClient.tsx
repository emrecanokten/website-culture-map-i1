'use client'

import { motion } from 'framer-motion'
import { BookOpen, Compass, Map, SlidersHorizontal } from 'lucide-react'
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

export default function CultureMapClient() {
  return (
    <div className="min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-6">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            The Culture Map,{' '}
            <span className="text-accent font-light">Visualised</span>
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            An interactive reading of Erin Meyer&apos;s eight scales for how
            national cultures differ at work. Choose a scale, compare countries,
            then map your own team.
          </p>
          <p className="text-sm text-gray-500 leading-relaxed">
            Positions are approximate transcriptions of published diagrams from
            Erin Meyer, <em>The Culture Map</em> (2014), for a personal
            educational tool. They are not official Culture Map data. Culture
            describes a range, not a person: personality still varies widely
            within every country.
          </p>
          <p className="text-sm text-gray-400 mt-4">
            Dataset: {summary.countryCount} countries across {summary.scaleCount}{' '}
            scales. Complete eight-scale coverage: {completeNames}.
          </p>
        </motion.header>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.04 }}
          className="mb-16"
        >
          <div className="flex items-center gap-3 mb-4">
            <Map className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-gray-900">
              Scales
            </h2>
          </div>
          <p className="text-gray-600 mb-6">
            Each scale has a scatter chart and a world map. Countries not on a
            scale stay grey on the map and are omitted from the scatter. Two
            quadrants pair scales that are easy to confuse.
          </p>
          <ScaleExplorer />
          <div className="mt-16 pt-12 border-t border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Quadrants
            </h3>
            <p className="text-gray-600 mb-6">
              Some scales are easy to mix up. These charts plot two at once,
              matching the paired maps in the book.
            </p>
            <QuadrantExplorer />
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="mb-16"
        >
          <div className="flex items-center gap-3 mb-4">
            <Compass className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-gray-900">Culture Guide</h2>
          </div>
          <p className="text-gray-600 mb-6">
            Select your nationality and the nationalities on your team. The
            guide will describe your relative position on each scale and plot a
            combined culture map.
          </p>
          <CultureGuide />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12 }}
          className="mb-16"
        >
          <div className="flex items-center gap-3 mb-4">
            <SlidersHorizontal className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-gray-900">
              Where do you sit?
            </h2>
          </div>
          <p className="text-gray-600 mb-6">
            Optionally record where you think you personally fall on each scale.
            Responses are anonymous and stored so the dataset can grow beyond
            the book diagrams.
          </p>
          <SelfAssessmentForm />
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16 }}
          className="bg-gray-50 rounded-lg p-8"
        >
          <div className="flex items-start gap-3">
            <BookOpen className="h-5 w-5 text-gray-500 mt-0.5" aria-hidden="true" />
            <p className="text-gray-600">
              Based on{' '}
              <a
                href="https://www.goodreads.com/en/book/show/22085568-the-culture-map"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-accent underline"
              >
                The Culture Map
              </a>{' '}
              by Erin Meyer. Relative position matters more than any absolute
              score: what you notice is the gap between two cultures, not where
              either sits on a universal line.
            </p>
          </div>
        </motion.aside>
      </div>
    </div>
  )
}
