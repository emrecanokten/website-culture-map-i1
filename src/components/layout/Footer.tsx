const SOCIAL_LINKS = [
  { name: 'X', href: 'https://x.com/emrecancode' },
  { name: 'LinkedIn', href: 'https://linkedin.com/in/emrecanokten' },
  { name: 'GitHub', href: 'https://github.com/emrecanokten' },
  { name: 'Medium', href: 'https://medium.com/@emrecanokten' },
  { name: 'Instagram', href: 'https://www.instagram.com/emrecanokten' },
] as const

export default function Footer() {
  return (
    <footer className="sheet-close">
      <nav aria-label="Elsewhere">
        {SOCIAL_LINKS.map((social) => (
          <a
            key={social.name}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {social.name}
          </a>
        ))}
      </nav>
      <p>© {new Date().getFullYear()} Emre Can Ökten</p>
    </footer>
  )
}
