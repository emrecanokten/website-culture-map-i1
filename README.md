# The Culture Map, Visualised

Standalone site for the Culture Map page. The layout, type, and charts match the page on [emrecanokten.com/culture-map](https://emrecanokten.com/culture-map).

## Stack

- Next.js 15, React 19, TypeScript, Tailwind CSS
- visx for the charts and map
- Supabase for anonymous self-assessment responses

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

The page runs at [http://localhost:3000](http://localhost:3000). Self-assessment saves only when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set. The table migration is in `supabase/migrations`.
