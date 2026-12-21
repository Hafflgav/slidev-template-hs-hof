// Motion of the emblem as in the animated logo of the website: the two colour
// blocks of each column swap places, on the left in each of the four moves, on the
// right in every second one. Timing and easing were measured on the frames of the
// GIF (see docs/sources.md). This file only holds the sequence; shapes and colours
// come from the local logo file alone.

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

interface Pose {
  /** The lower block is on top. */
  flipped?: boolean
  /** The blocks have swapped their heights. */
  swapped?: boolean
}

// Seconds per move
const REST = 0.8
const MOVE = 0.6

// The first pose is the original; after the last one, the loop starts again.
const LEFT: Pose[] = [{}, { flipped: true }, { swapped: true }, { flipped: true, swapped: true }]
const RIGHT: Pose[] = [{}, { flipped: true }, { flipped: true }, {}]

export const LOGO_LOOP = `${LEFT.length * (REST + MOVE)}s cubic-bezier(.3, 0, .1, 1) infinite`

const round = (value: number) => Number(value.toFixed(6))

/** Two shapes of equal width that lie flush on top of each other form a column. */
export function findColumns<T extends Box>(boxes: T[]) {
  const columns: [upper: T, lower: T][] = []
  for (const upper of boxes) {
    const near = (a: number, b: number) => Math.abs(a - b) < upper.width * 0.02
    const lower = boxes.find(box => box !== upper && near(box.x, upper.x) && near(box.width, upper.width) && near(box.y, upper.y + upper.height))
    if (lower)
      columns.push([upper, lower])
  }
  return columns.sort((a, b) => a[0].x - b[0].x)
}

function place([upper, lower]: [Box, Box], { flipped, swapped }: Pose) {
  const [a, b] = swapped ? [lower.height, upper.height] : [upper.height, lower.height]
  return flipped
    ? [{ y: upper.y + b, height: a }, { y: upper.y, height: b }]
    : [{ y: upper.y, height: a }, { y: upper.y + a, height: b }]
}

/** Keyframes per block. Empty unless the file contains exactly two columns. */
export function logoMotion<T extends Box>(boxes: T[]) {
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
