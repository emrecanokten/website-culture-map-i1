import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        accent: {
          DEFAULT: '#8f1d1d',
          light: '#a33a3a',
          dark: '#6e1616',
        },
        ink: '#161616',
        paper: '#f7f7f5',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
export default config
