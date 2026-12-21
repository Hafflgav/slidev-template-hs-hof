import placeholder from '../assets/logo-placeholder.svg'
import { LOGO_LOOP, logoMotion } from '../utils/logoMotion'

// Vite resolves patterns with a leading "/" relative to the deck's folder. If
// brand/logo.svg (or .png, .webp) is there, it is used, otherwise the placeholder
// appears. This keeps the logo out of the theme package until it is approved.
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

const asUrl = (svg: string | SVGSVGElement) =>
  `data:image/svg+xml,${encodeURIComponent(typeof svg === 'string' ? svg : new XMLSerializer().serializeToString(svg))}`

/**
 * If the theme recognises the emblem, it crops the empty margin of the file,
 * because the layouts keep the clear space themselves, and creates the moving
 * version. Any other file appears as it is.
 */
function prepare(source: string): { still: string, moving?: string } {
  const svg = document.importNode(new DOMParser().parseFromString(source, 'image/svg+xml').documentElement, true)
  if (!(svg instanceof SVGSVGElement))
    return { still: asUrl(source) }

  // getBBox() only measures rendered elements, hence hidden instead of display:
  // none. The shadow root keeps the file's classes and IDs away from the slides.
  const host = document.createElement('div')
  host.style.cssText = 'position: absolute; visibility: hidden'
  host.attachShadow({ mode: 'open' }).append(svg)
  document.body.append(host)
  const { x, y, width, height } = svg.getBBox()
  const shapes = [...svg.querySelectorAll<SVGGraphicsElement>(':is(rect, path, polygon):not([transform])')].map((element) => {
    const box = element.getBBox()
    return { element, x: box.x, y: box.y, width: box.width, height: box.height }
  })
  host.remove()

  const motion = logoMotion(shapes)
  if (!motion.length)
    return { still: asUrl(source) }

  svg.setAttribute('viewBox', `${x} ${y} ${width} ${height}`)
  svg.setAttribute('width', String(width))
  svg.setAttribute('height', String(height))
  const still = asUrl(svg)

  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  motion.forEach(({ block, keyframes }, i) => {
    style.append(`@keyframes hof-block-${i} { ${keyframes} }\n`)
    block.element.style.animation = `hof-block-${i} ${LOGO_LOOP}`
  })
  svg.append(style)
  return { still, moving: asUrl(svg) }
}

// SVG before PNG before WebP, so that an approved vector file always wins.
const logo = vector['/brand/logo.svg']
  ? prepare(vector['/brand/logo.svg'])
  : { still: raster['/brand/logo.png'] ?? raster['/brand/logo.webp'] }

export const logoSrc: string = logo.still ?? placeholder
export const logoMovingSrc: string | undefined = logo.moving
export const logoIsPlaceholder = !logo.still
