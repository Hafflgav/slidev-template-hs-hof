import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findColumns, logoMotion } from '../utils/logoMotion.ts'

// Invented shapes, not the logo: two columns with blocks of 10 and 30 units, plus
// a single shape, two letters on separate lines and a thin rule.
const a = { id: 'a', x: 5, y: 100, width: 20, height: 10 }
const b = { id: 'b', x: 5, y: 110, width: 20, height: 30 }
const c = { id: 'c', x: 60, y: 100, width: 20, height: 30 }
const d = { id: 'd', x: 60, y: 130, width: 20, height: 10 }
const others = [
  { id: 'single', x: 30, y: 110, width: 20, height: 10 },
  { id: 'line1', x: 90, y: 100, width: 8, height: 12 },
  { id: 'line2', x: 90, y: 118, width: 8, height: 12 },
  { id: 'rule', x: 90, y: 140, width: 50, height: 0.1 },
]

// Position of a block in the four poses, calculated from the keyframes.
function poses({ block, keyframes }) {
  const steps = [...keyframes.matchAll(/translateY\((.+?)px\) scaleY\((.+?)\)/g)]
  return steps.map(([, shift, scale]) => {
    const top = block.y * scale + Number(shift)
    return [top, top + block.height * scale].map(value => Math.round(value * 1000) / 1000)
  })
}

test('finds columns of two flush blocks, from left to right', () => {
  const columns = findColumns([d, ...others, b, c, a])
  assert.deepEqual(columns.map(column => column.map(box => box.id)), [['a', 'b'], ['c', 'd']])
})

test('tolerates small rounding errors in the file', () => {
  const columns = findColumns([a, { ...b, x: 5.004, y: 110.004, width: 19.996 }])
  assert.equal(columns.length, 1)
})

test('swaps the blocks like the logo on the website', () => {
  const motion = logoMotion([a, b, c, d, ...others])
  const byId = Object.fromEntries(motion.map(m => [m.block.id, poses(m)]))
  // The left blocks swap places and heights, the right ones only places in every
  // second move. The last value closes the loop with the first pose.
  assert.deepEqual(byId, {
    a: [[100, 110], [130, 140], [100, 130], [110, 140], [100, 110]],
    b: [[110, 140], [100, 130], [130, 140], [100, 110], [110, 140]],
    c: [[100, 130], [110, 140], [110, 140], [100, 130], [100, 130]],
    d: [[130, 140], [100, 110], [100, 110], [130, 140], [130, 140]],
  })
})

test('starts every loop at rest in the unchanged original', () => {
  for (const { keyframes } of logoMotion([a, b, c, d])) {
    assert.match(keyframes, /^0%, 14\.\d+% \{ transform: translateY\(0px\) scaleY\(1\) \}/)
    assert.match(keyframes, /100% \{ transform: translateY\(0px\) scaleY\(1\) \}$/)
  }
})

test('moves nothing if the file does not have two columns', () => {
  assert.deepEqual(logoMotion([]), [])
  assert.deepEqual(logoMotion(others), [])
  assert.deepEqual(logoMotion([a, b, ...others]), [])
})
