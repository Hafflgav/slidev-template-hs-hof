import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'
import { renderHandout } from '../utils/handout.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const dir = mkdtempSync(join(tmpdir(), 'hof-handout-'))
after(() => rmSync(dir, { recursive: true }))

// Settings as Slidev resolves them: htmlAttrs.lang is German because of the theme.
const german = { kicker: 'Sommersemester 2027', themeConfig: { course: 'Kurs' }, title: 'Folien', htmlAttrs: { lang: 'de' } }
const english = { ...german, lang: 'en' }
const render = (source, config = english) => renderHandout(source, join(dir, 'page.md'), { config })
const body = (source, config) => render(source, config).split('<main>')[1]
const colors = html => [...html.matchAll(/hof-color-(\w+)/g)].map(m => m[1])

function handout(...args) {
  const result = spawnSync(process.execPath, [join(root, 'bin/handout.mjs'), ...args], { cwd: dir, encoding: 'utf8' })
  return { status: result.status, out: result.stdout + result.stderr }
}

test('the title block takes course and kicker from the deck, the page can replace them', () => {
  const html = render('# A *good* title')
  assert.match(html, /<p class="kicker">Sommersemester 2027<\/p>\n<h1>A <em>good<\/em> title<\/h1>\n<p class="course">Kurs<\/p>/)
  assert.match(html, /<title>A good title<\/title>/)
  assert.match(html, /--handout-footer: "Kurs · A good title"/)
  const own = render('---\nkicker: Worksheet 1\ncourse: "\\"Q\\" & A"\n---\n\n# Title')
  assert.match(own, /<p class="kicker">Worksheet 1<\/p>[\s\S]*<p class="course">&quot;Q&quot; &amp; A<\/p>/)
  assert.match(own, /--handout-footer: "\\22 Q\\22 {2}& A · Title"/)
  assert.match(render('# Geschäfts&shy;prozess'), /<title>Geschäftsprozess<\/title>[\s\S]*<h1>Geschäfts\u00ADprozess<\/h1>/)
  // As in the footer of the slides, the title of the deck stands in for the course.
  assert.match(render('# Title', { ...english, themeConfig: {} }), /--handout-footer: "Folien · Title"/)
})

test('squares of the headings follow the chapter colours', () => {
  const html = body('# T\n\n## A\n\n## B\n\n### C\n\n## D\n\n## E\n\n## A')
  assert.deepEqual(colors(html), ['yellow', 'green', 'red', 'blue', 'yellow'])
  assert.deepEqual([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]), ['a', 'b', 'c', 'd', 'e', 'a-1'])
})

test('a table with only centred columns becomes tiles, red comes last', () => {
  const tiles = body('# T\n\n| 1 | 2 | 3 | 4 |\n|:-:|:-:|:-:|:-:|\n| Read | Draw | Compare | Hand in |\n| `a` | b | c | d |\n| e | | | |')
  assert.deepEqual(colors(tiles), ['yellow', 'green', 'blue', 'red'])
  assert.match(tiles, /repeat\(4, /)
  assert.match(tiles, /<p class="tile__label">1<\/p>\n<p class="tile__title">Read<\/p>\n<p><code>a<\/code><\/p>\n<p>e<\/p>\n<\/div>/)
  assert.doesNotMatch(tiles, /<table|<p><\/p>/)
  assert.match(body(`# T\n\n${'| x '.repeat(5)}|\n${'|:-:'.repeat(5)}|\n${'| y '.repeat(5)}|`), /repeat\(3, /)
  // One column that is not centred, or no row for the titles
  assert.match(body('# T\n\n| a | b |\n|:-:|---|\n| c | d |'), /<table>/)
  assert.match(body('# T\n\n| a | b |\n|:-:|:-:|'), /<table>/)
})

test('quotes become notes or open points in the language of the page', () => {
  assert.match(body('# T\n\n> Read the case first.'), /<div class="box hof-plane hof-color-soft">\n<p>Read the case first\.<\/p>\n<\/div>/)
  const open = /<div class="box hof-plane hof-color-yellow">\n<span class="box__tag">Open<\/span>\n<p>The room is not confirmed\.<\/p>/
  assert.match(body('# T\n\n> Open point: the room is not confirmed.'), open)
  assert.match(body('# T\n\n> **Open point:** The room is not confirmed.'), open)
  assert.match(body('# T\n\n> Offener Punkt: Der Raum steht nicht fest.', german), /<span class="box__tag">Offen<\/span>\n<p>Der Raum steht nicht fest\./)
  assert.match(body('# T\n\n> Open points:\n>\n> - a\n> - b'), /Open<\/span>\s*<ul>/)
  assert.deepEqual(colors(body('# T\n\n> An open point: nothing.')), ['soft'])
})

test('items with brackets become boxes to tick', () => {
  const html = body('# T\n\n- [ ] Every task has a verb.\n- [x] Done\n- [Link](https://example.org)')
  assert.match(html, /<li class="task"><input type="checkbox" disabled>Every task has a verb\.<\/li>/)
  assert.match(html, /<li class="task"><input type="checkbox" disabled checked>Done<\/li>/)
  assert.match(html, /<li><a href="https:\/\/example\.org">Link<\/a><\/li>/)
})

test('the language follows the deck, the page can change it', () => {
  const lang = html => html.match(/<html lang="([^"]+)">/)[1]
  const placeholder = html => html.match(/class="cover__logo"[^>]* alt="([^"]+)"/)[1]
  assert.equal(lang(render('# T', german)), 'de')
  assert.equal(placeholder(render('# T', german)), 'Platzhalter für das Logo der Hochschule Hof')
  assert.equal(lang(render('# T')), 'en')
  assert.equal(placeholder(render('# T')), 'Placeholder for the Hof University logo')
  assert.equal(lang(render('# T', { ...german, htmlAttrs: { lang: 'en-GB' } })), 'en-GB')
  assert.equal(lang(render('---\nlang: de\n---\n\n# T')), 'de')
})

test('the HTML loads nothing, comments and links to other files disappear', () => {
  cpSync(join(root, 'assets/logo-placeholder.svg'), join(dir, 'a picture.svg'))
  const html = render('# T\n\n<!-- For\n\nlecturers -->\n\n![Alt text](a%20picture.svg)\n\n[Sheet](sheet.md), [below](#t), https://example.org')
  assert.doesNotMatch(html, /src="(?!data:)|url\((?!['"]data:)/)
  assert.doesNotMatch(html, /<script|<link|@import|lecturers/)
  assert.match(html, /<img src="data:image\/svg\+xml;base64,[^"]+" alt="Alt text">/)
  assert.match(html, /<em>Sheet<\/em>, <a href="#t">below<\/a>, <a href="https:\/\/example\.org">/)
})

test('reports all problems with file and line', () => {
  writeFileSync(join(dir, 'slides.md'), '# Deck')
  writeFileSync(join(dir, 'bad.md'), '---\nkicker: x\n---\n\n# T\n\n<div>x</div>\n\n![](https://example.org/a.png)\n\n![Alt](missing.png)\n\n```mermaid\n```\n\n# T')
  writeFileSync(join(dir, 'untitled.md'), 'Text\n\n<kbd>Esc</kbd> and H<sub>2</sub>O')
  const { status, out } = handout('bad.md', 'untitled.md', 'none.md')
  assert.equal(status, 1)
  assert.deepEqual(out.trim().split('\n').map(line => line.split('  ')[0]), [
    'bad.md:7', 'bad.md:9', 'bad.md:9', 'bad.md:11', 'bad.md:13', 'bad.md:16', 'untitled.md:1', 'There is no file none.md',
  ])
  assert.equal(existsSync(join(dir, 'handouts')), false)
})

test('prints the demo page as an A4 PDF with the fonts and colours of the theme', (t) => {
  // The deck has no brand folder, so the placeholder is printed.
  cpSync(join(root, 'deck/worksheets'), join(dir, 'deck/worksheets'), { recursive: true })
  writeFileSync(join(dir, 'deck/slides.md'), '---\nlang: en\n---\n\n# Deck')
  const { status, out } = handout('deck/worksheets/order-process.md', '--out', 'pdf')
  if (/Executable doesn't exist/.test(out))
    return t.skip('Chromium is not installed')
  assert.equal(status, 0, out)
  assert.match(out, /order-process\.pdf {2}\(placeholder/)
  const pdf = readFileSync(join(dir, 'pdf/order-process.pdf'))
  const text = pdf.toString('latin1')

  const pages = [...text.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map(([, width, height]) => [width, height].map(pt => Math.round(pt / 72 * 25.4)))
  assert.deepEqual(pages, [[210, 297]])

  // An embedded font is a Type 3 font, which consists of its glyphs, or has a file.
  const fonts = [...text.matchAll(/\/Type \/Font\n\/Subtype \/(\w+)/g)].map(m => m[1])
  const files = text.match(/\/FontFile/g) ?? []
  assert.ok(fonts.includes('Type3'))
  assert.equal(fonts.filter(type => type !== 'Type3').length, files.length)

  const palette = readFileSync(join(root, 'styles/theme.css'), 'utf8').match(/#[0-9a-f]{6}\b/g)
  const used = new Set()
  for (const { index, 0: { length } } of text.matchAll(/stream\r?\n/g)) {
    let content = ''
    try { content = inflateSync(pdf.subarray(index + length)).toString('latin1') }
    catch {}
    for (const [, rgb] of content.matchAll(/([\d.]+ [\d.]+ [\d.]+) (?:rg|RG)\b/g))
      used.add(`#${rgb.split(' ').map(value => Math.round(value * 255).toString(16).padStart(2, '0')).join('')}`)
  }
  assert.ok(used.size > 5, [...used].join(' '))
  assert.deepEqual([...used].filter(color => !palette.includes(color)), [])
})
