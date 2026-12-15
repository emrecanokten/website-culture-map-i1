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
          className="rounded-lg border border-gray-100 bg-white p-5 shadow-sm"
          style={{ borderLeftWidth: 4, borderLeftColor: card.color }}
        >
          <h3 className="text-lg font-semibold text-gray-900">{card.label}</h3>
          <p className="text-sm text-gray-500 mb-3">
            {card.leftPole} ← → {card.rightPole}
          </p>
          <p
            className={`text-sm leading-relaxed ${
              card.skipped ? 'text-gray-500' : 'text-gray-700'
            }`}
          >
            {card.body}
          </p>
          {card.omittedNote && (
            <p className="text-xs text-gray-400 mt-3">{card.omittedNote}</p>
          )}
        </article>
      ))}
    </div>
  )
}
