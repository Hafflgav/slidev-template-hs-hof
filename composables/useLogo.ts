import placeholder from '../assets/logo-placeholder.svg'
import { prepareLogo } from '../utils/logo.mjs'

// Vite resolves patterns with a leading "/" relative to the deck's folder. If
// brand/logo.svg (or .png, .webp) is there, it is used, otherwise the placeholder
// appears. This keeps the logo out of the theme package until it is approved.
// bin/handout.mjs looks for the same files.
const vector = import.meta.glob('/brand/logo.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>
const raster = import.meta.glob('/brand/logo.{png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

// SVG before PNG before WebP, so that an approved vector file always wins.
const logo = vector['/brand/logo.svg']
  ? prepareLogo(vector['/brand/logo.svg'])
  : { still: raster['/brand/logo.png'] ?? raster['/brand/logo.webp'] }

export const logoSrc: string = logo.still ?? placeholder
export const logoMovingSrc: string | undefined = logo.moving
export const logoIsPlaceholder = !logo.still
