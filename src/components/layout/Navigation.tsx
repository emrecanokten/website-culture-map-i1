const SITE = 'https://emrecanokten.com'

const PATHS = [
  { number: '01', name: 'Projects', href: '/projects' },
  { number: '02', name: 'Articles', href: '/articles' },
  { number: '03', name: 'Library', href: '/library' },
  { number: '04', name: 'Contact', href: '/contact' },
] as const

export default function Navigation() {
  return (
    <header className="sheet-bar">
      <a href={SITE} className="sheet-bar-name">
        Emre Can Ökten
      </a>
      <nav className="sheet-bar-paths" aria-label="Paths">
        {PATHS.map((path) => (
          <a key={path.href} href={`${SITE}${path.href}`}>
            <span>{path.number}</span>
            {path.name}
          </a>
        ))}
      </nav>
    </header>
  )
}
