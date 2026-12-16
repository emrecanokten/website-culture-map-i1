# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Someone on a multicultural team, before a meeting or a project, trying to see where national work styles differ.

## Product Purpose

The Culture Map, Visualised is a personal educational tool by Emre Can Ökten. It turns Erin Meyer's eight scales for how national cultures differ at work into an interactive instrument: explore a scale, compare countries, then place your own nationality against the nationalities on your team.

Success means the page feels like a careful research instrument: precise, sourced, and obviously not a copy of the official Culture Map tool.

## Positioning

Relative position is the point. The page plots approximate positions transcribed from the published diagrams in Erin Meyer, *The Culture Map* (2014), then shows the gap between your culture and the cultures on your team. It is not official Culture Map data, and a country describes a range, not a person.

## Operating Context

Used when a cross-cultural working situation is coming up. The visitor picks nationalities, reads where those cultures sit relative to each other on each scale, and can optionally record where they personally think they fall.

## Capabilities and Constraints

The page keeps every current capability:

- Eight scales, each with a scatter chart and a world map. Countries missing from a scale stay grey on the map and drop out of the scatter.
- Paired quadrant charts for scales that are easy to confuse, matching the paired maps in the book.
- A culture guide: select your nationality and the nationalities on your team, read your relative position on each scale, and see a combined map.
- An optional anonymous self-assessment, stored so the dataset can grow beyond the book diagrams. It saves only when Supabase public env vars are set.

Positions are approximate transcriptions for a personal educational tool. They are not official data. Personality still varies widely within every country.

Reading order stays as it is: introduction, scales, quadrants, culture guide, then the optional self-assessment. Every feature stays and still works.

The disclaimer and the book credit stay in substance. Scale names and scale explanations stay as they are. Copy elsewhere can tighten only when a fact would otherwise be lost.

A polished result feels wrong if the page reads as a marketing site or a personality quiz.

## Brand Commitments

The page is titled "The Culture Map, Visualised" and is credited to Emre Can Ökten, with a link to emrecanokten.com. The book credit is Erin Meyer, *The Culture Map*. The voice on the page is careful and sourced. The canonical site is https://theculturemap.vercel.app.

## Evidence on Hand

- Scale positions, country names, and chart copy live in the app source. They are transcriptions of published diagrams, not a licensed dataset.
- There are no official scores, customer claims, or testimonials to invent.

## Product Principles

- Show the gap between cultures, not a verdict about a person.
- Stay obviously unofficial and sourced.
- A team member should be able to see the work-style differences that matter before they meet.
- Every current capability remains available.
- Precision and sourcing come before persuasion.
