// The local logo file on slides and handouts: recognises the emblem, crops the
// margin of the file and moves the emblem as in the animated logo of the website.
// There, the two colour blocks of each column swap places, on the left in each of
// the four moves, on the right in every second one. Timing and easing were measured
// on the frames of the GIF (see docs/sources.md). This file only holds the sequence;
// shapes and colours come from the local logo file alone.
// Without imports, because bin/handout.mjs loads it into its page as it is.

/** @typedef {{ x: number, y: number, width: number, height: number }} Box */

// Seconds per move
const REST = 0.8
const MOVE = 0.6

// Poses of a column: flipped means that the lower block is on top, swapped that the
// blocks have swapped their heights. The first pose is the original; after the last
// one, the loop starts again.
const LEFT = [{}, { flipped: true }, { swapped: true }, { flipped: true, swapped: true }]
const RIGHT = [{}, { flipped: true }, { flipped: true }, {}]

const LOGO_LOOP = `${LEFT.length * (REST + MOVE)}s cubic-bezier(.3, 0, .1, 1) infinite`

const round = value => Number(value.toFixed(6))

/**
 * Two shapes of equal width that lie flush on top of each other form a column.
 * @template {Box} T
 * @param {T[]} boxes
 */
export function findColumns(boxes) {
  /** @type {[upper: T, lower: T][]} */
  const columns = []
  for (const upper of boxes) {
    const near = (a, b) => Math.abs(a - b) < upper.width * 0.02
    const lower = boxes.find(box => box !== upper && near(box.x, upper.x) && near(box.width, upper.width) && near(box.y, upper.y + upper.height))
    if (lower)
      columns.push([upper, lower])
  }
  return columns.sort((a, b) => a[0].x - b[0].x)
}

function place([upper, lower], { flipped, swapped }) {
  const [a, b] = swapped ? [lower.height, upper.height] : [upper.height, lower.height]
  return flipped
    ? [{ y: upper.y + b, height: a }, { y: upper.y, height: b }]
    : [{ y: upper.y, height: a }, { y: upper.y + a, height: b }]
}

/**
 * Keyframes per block. Empty unless the file contains exactly two columns.
 * @template {Box} T
 * @param {T[]} boxes
 */
export function logoMotion(boxes) {
  const columns = findColumns(boxes)
  if (columns.length !== 2)
    return []
  return columns.flatMap((column, i) => column.map((block, j) => {
    const poses = i === 0 ? LEFT : RIGHT
    const transforms = poses.map((pose) => {
      const target = place(column, pose)[j]
      const scale = target.height / block.height
      return `transform: translateY(${round(target.y - block.y * scale)}px) scaleY(${round(scale)})`
    })
    const share = 100 / poses.length
    const rest = share * REST / (REST + MOVE)
    const keyframes = transforms.map((transform, n) => `${round(n * share)}%, ${round(n * share + rest)}% { ${transform} }`)
    return { block, keyframes: [...keyframes, `100% { ${transforms[0]} }`].join(' ') }
  }))
}

const asUrl = svg =>
  `data:image/svg+xml,${encodeURIComponent(typeof svg === 'string' ? svg : new XMLSerializer().serializeToString(svg))}`

/**
 * If the theme recognises the emblem, it crops the empty margin of the file,
 * because the layouts keep the clear space themselves, and creates the moving
 * version. Any other file appears as it is. Runs in the browser.
 * @param {string} source content of the SVG file
 * @returns {{ still: string, moving?: string }} image addresses
 */
export function prepareLogo(source) {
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
  const shapes = [...svg.querySelectorAll(':is(rect, path, polygon):not([transform])')].map((element) => {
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
