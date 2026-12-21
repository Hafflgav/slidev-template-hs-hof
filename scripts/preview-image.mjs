#!/usr/bin/env node
// Creates docs/preview.png from four slides of the example deck.
// The local logo must not appear in the picture: deck/brand moves to
// .slidev/brand-parked while the slides are captured and always moves back.
// Usage: npm run preview:image
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-chromium'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SLIDES = [1, 3, 6, 19]
const brand = join(root, 'deck', 'brand')
const parked = join(root, '.slidev', 'brand-parked')
const shots = join(root, '.slidev', 'preview-image')
const target = join(root, 'docs', 'preview.png')

if (existsSync(parked)) {
  console.error(`${parked} already exists, probably from an interrupted run. Move the folder back to deck/brand first.`)
  process.exit(1)
}

let moved = false
function restore() {
  if (moved) {
    moved = false
    renameSync(parked, brand)
    console.log('Logo moved back to deck/brand')
  }
}
// Also applies when a library calls process.exit().
process.on('exit', restore)

// Ctrl+C, kill and a closed terminal end the export, not this script; it then
// moves the logo back.
let child = null
let stopped = null
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    stopped = signal
    child?.kill(signal)
  })
}

if (existsSync(brand)) {
  mkdirSync(dirname(parked), { recursive: true })
  renameSync(brand, parked)
  moved = true
  console.log(`Logo parked in ${parked} while the slides are captured`)
}
try {
  const slidev = join(root, 'node_modules', '@slidev', 'cli', 'bin', 'slidev.mjs')
  const status = await new Promise((done, fail) => {
    child = spawn(process.execPath, [slidev, 'export', 'deck/slides.md', '--format', 'png', '--output', shots, '--range', SLIDES.join(',')], { cwd: root, stdio: 'inherit' })
    child.on('error', fail)
    child.on('exit', (code, signal) => done(signal ?? code))
  })
  child = null
  if (stopped || status !== 0)
    throw new Error(`slidev export ended with ${stopped ?? status}`)

  // The background is the light grey from styles/theme.css.
  const soft = readFileSync(join(root, 'styles', 'theme.css'), 'utf8').match(/--hof-soft:\s*([^;]+);/)[1]
  const files = readdirSync(shots)
  const tiles = SLIDES.map((no) => {
    const file = files.find(f => new RegExp(`^0*${no}\\.png$`).test(f))
    if (!file)
      throw new Error(`slide ${no} is missing in ${shots}`)
    return `data:image/png;base64,${readFileSync(join(shots, file)).toString('base64')}`
  })
  const html = `<!doctype html><body style="margin:0;background:${soft}">
<div style="display:grid;grid-template-columns:repeat(2,780px);gap:16px;padding:24px">
${tiles.map(src => `<img src="${src}" style="display:block;width:780px">`).join('\n')}
</div></body>`

  // Without Playwright's own signal handlers, which would call process.exit().
  const browser = await chromium.launch({ handleSIGINT: false, handleSIGTERM: false, handleSIGHUP: false })
  try {
    const page = await browser.newPage({ viewport: { width: 1624, height: 900 }, deviceScaleFactor: 1 })
    await page.setContent(html, { waitUntil: 'load' })
    const png = await page.screenshot({ fullPage: true })
    if (stopped)
      throw new Error(`interrupted (${stopped})`)
    writeFileSync(target, png)
  }
  finally {
    await browser.close()
  }
  console.log(`wrote ${target}`)
}
finally {
  restore()
}
