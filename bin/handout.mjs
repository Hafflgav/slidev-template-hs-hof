#!/usr/bin/env node
// Prints Markdown pages as A4 PDFs in the look of the slides. Course, kicker,
// language and logo come from the deck that a page belongs to.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { findDeck, loadDeck, renderHandout } from '../utils/handout.mjs'

const USAGE = `Usage: hof-handout <page.md> [more pages] [options]

  --out <folder>              folder for the PDFs (default: handouts)
  --deck <slides.md>          entry file of the deck (default: slides.md, deck/slides.md
                              or slides/slides.md, searched from the page's folder upwards)
  --executable-path <file>    installed Chrome or Chromium instead of the one from Playwright`

const LOGO_MODULE = `data:text/javascript;base64,${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'utils', 'logo.mjs')).toString('base64')}`
// Height between the page margins from styles/handout.css, in px
const PAGE_HEIGHT = (297 - 17 - 19) * 96 / 25.4

function readArgs() {
  const { values, positionals: pages } = parseArgs({
    allowPositionals: true,
    options: {
      'out': { type: 'string', default: 'handouts' },
      'deck': { type: 'string' },
      'executable-path': { type: 'string' },
      'help': { type: 'boolean', short: 'h' },
    },
  })
  return { ...values, pages }
}

// Reads all pages before the first one is printed, so that one run shows all problems.
async function prepare({ pages, deck, out }) {
  const decks = new Map()
  const jobs = new Map()
  const problems = []
  for (const page of pages) {
    try {
      const target = join(out, `${basename(page, extname(page))}.pdf`)
      if (jobs.has(target))
        throw new Error(`${page}: another page of this run already becomes ${target}`)
      if (!statSync(page, { throwIfNoEntry: false })?.isFile())
        throw new Error(`There is no file ${page}`)
      const entry = deck ? resolve(deck) : findDeck(page)
      if (!entry || !existsSync(entry))
        throw new Error(deck ? `The deck ${deck} does not exist` : `${page}: no deck found, name its entry file with --deck path/to/slides.md`)
      if (!decks.has(entry))
        decks.set(entry, await loadDeck(entry))
      const settings = decks.get(entry)
      jobs.set(target, { html: renderHandout(readFileSync(page, 'utf8'), resolve(page), settings), logo: settings.logo })
    }
    catch (error) {
      problems.push(error.message)
    }
  }
  if (problems.length)
    throw new Error([...new Set(problems)].join('\n'))
  return jobs
}

async function launch(executablePath) {
  const { chromium } = await import('playwright-chromium').catch(() => {
    throw new Error('hof-handout prints with Chromium from playwright-chromium. Install it: npm install -D -E playwright-chromium')
  })
  // Without the flag, Chromium on Linux rounds the letter widths to whole pixels,
  // and the letters in the PDF stand unevenly.
  return chromium.launch({ executablePath, args: ['--font-render-hinting=none'] })
}

async function print(browser, { html, logo }, target) {
  // As wide as the paper, so that the heights measured below are the printed ones.
  // Offline, because a handout must not load anything from other servers.
  const tab = await browser.newPage({ offline: true, viewport: { width: 794, height: 1123 } })
  await tab.emulateMedia({ media: 'print' })
  await tab.setContent(html)
  if (logo?.endsWith('.svg')) {
    // Crops the empty margin of the file as on the slides.
    await tab.evaluate(async ([module, source]) => {
      const { prepareLogo } = await import(module)
      const image = document.querySelector('.cover__logo')
      image.src = prepareLogo(source).still
      await image.decode()
    }, [LOGO_MODULE, readFileSync(logo, 'utf8')])
  }
  await tab.evaluate(async (pageHeight) => {
    await Promise.all([...document.fonts].map(font => font.load()))
    for (const table of document.querySelectorAll('table')) {
      for (const cell of table.querySelectorAll('th, td'))
        cell.classList.toggle('short', cell.textContent.length <= 20)
      const { paddingLeft, paddingRight } = getComputedStyle(table.parentElement)
      const width = Math.ceil(table.parentElement.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight))
      for (const step of ['keep-short', '', 'break-words']) {
        table.className = step
        if (table.offsetWidth <= width)
          break
      }
    }
    // Longer blocks may break across pages, boxes sooner, because they are mostly text.
    for (const block of document.querySelectorAll('table, pre, .box'))
      block.classList.toggle('breakable', block.offsetHeight > pageHeight / (block.matches('.box') ? 4 : 2))
  }, PAGE_HEIGHT)
  await tab.pdf({ path: target, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })
  await tab.close()
}

try {
  const args = readArgs()
  if (args.help || !args.pages.length) {
    console.log(USAGE)
    process.exit(args.help ? 0 : 1)
  }
  const jobs = await prepare(args)
  const browser = await launch(args['executable-path'])
  try {
    for (const [target, job] of jobs) {
      await print(browser, job, target)
      console.log(`${target}  (${job.logo ? `logo from ${relative(process.cwd(), job.logo)}` : 'placeholder, because the deck has no logo file'})`)
    }
  }
  finally {
    await browser.close()
  }
}
catch (error) {
  console.error(error.message)
  process.exit(1)
}
