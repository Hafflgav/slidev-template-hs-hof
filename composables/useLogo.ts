import placeholder from '../assets/logo-placeholder.svg'

// Vite resolves patterns with a leading "/" relative to the deck's folder. If
// brand/logo.svg (or .png, .webp) is there, it is used, otherwise the placeholder
// appears. This keeps the logo out of the theme package until it is approved.
const found = import.meta.glob('/brand/logo.{svg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

// SVG before PNG before WebP, so that an approved vector file always wins.
const deckLogo = found['/brand/logo.svg'] ?? found['/brand/logo.png'] ?? found['/brand/logo.webp']

export const logoSrc: string = deckLogo ?? placeholder
export const logoIsPlaceholder = !deckLogo
