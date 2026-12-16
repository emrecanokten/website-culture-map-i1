'use client'

import type { GuideCardContent } from '@/lib/culture-map'

type GuideCardsProps = {
  cards: GuideCardContent[]
}

export default function GuideCards({ cards }: GuideCardsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {cards.map((card) => (
        <article
          key={card.scaleId}
          className="border border-ink bg-paper p-5"
        >
          <h3 className="text-lg font-semibold text-ink">{card.label}</h3>
          <p className="text-sm text-ink-soft mb-3">
            {card.leftPole} ← → {card.rightPole}
          </p>
          <p
            className={`text-sm leading-relaxed ${
              card.skipped ? 'text-ink-soft' : 'text-ink'
            }`}
          >
            {card.body}
          </p>
          {card.omittedNote && (
            <p className="text-xs text-ink-soft mt-3">{card.omittedNote}</p>
          )}
        </article>
      ))}
    </div>
  )
}
