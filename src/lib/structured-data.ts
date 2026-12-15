export function generateCultureMapStructuredData(): object {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "The Culture Map, Visualised",
    url: "https://the-culture-map.vercel.app",
    image: "https://the-culture-map.vercel.app/og-culture-map.png",
    description:
      "Interactive visualisations of Erin Meyer’s eight Culture Map scales: explore country positions, compare your team, and record where you sit.",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "GBP",
    },
    author: {
      "@type": "Person",
      name: "Emre Can Ökten",
      url: "https://emrecanokten.com",
    },
    about: {
      "@type": "Book",
      name: "The Culture Map",
      author: {
        "@type": "Person",
        name: "Erin Meyer",
      },
      datePublished: "2014",
      sameAs:
        "https://www.goodreads.com/en/book/show/22085568-the-culture-map",
    },
  }
}
