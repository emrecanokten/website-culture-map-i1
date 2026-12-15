import type { Metadata } from 'next'
import './globals.css'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: 'The Culture Map, Visualised | Emre Can Ökten',
  description:
    'Interactive visualisations of Erin Meyer’s eight Culture Map scales: explore country positions, compare your team, and see where cultures differ at work.',
  authors: [{ name: 'Emre Can Okten' }],
  creator: 'Emre Can Okten',
  alternates: {
    canonical: 'https://the-culture-map.vercel.app',
  },
  icons: {
    icon: [
      { url: '/images/icons/Logo EO - Favicon.svg', type: 'image/svg+xml' },
      { url: '/images/icons/Logo EO - Favicon.png', type: 'image/png' },
    ],
    shortcut: '/images/icons/Logo EO - Favicon.png',
    apple: '/images/icons/Logo EO - Favicon.png',
  },
  openGraph: {
    title: 'The Culture Map, Visualised | Emre Can Ökten',
    description:
      'Interactive visualisations of Erin Meyer’s eight Culture Map scales: explore country positions, compare your team, and see where cultures differ at work.',
    type: 'website',
    url: 'https://the-culture-map.vercel.app',
    images: [
      {
        url: 'https://the-culture-map.vercel.app/og-culture-map.png',
        width: 1200,
        height: 630,
        alt: 'The Culture Map, Visualised - Emre Can Ökten',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Culture Map, Visualised | Emre Can Ökten',
    description:
      'Interactive visualisations of Erin Meyer’s eight Culture Map scales: explore country positions, compare your team, and see where cultures differ at work.',
    images: ['https://the-culture-map.vercel.app/og-culture-map.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <Navigation />
          <main className="flex-grow">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
