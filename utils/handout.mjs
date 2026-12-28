// Turns a Markdown page into the HTML of an A4 handout; bin/handout.mjs prints it.
// The page stays plain Markdown. AUTHORING.md describes what becomes what, and
// styles/handout.css holds the design.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { load, parseSync, resolveConfig } from '@slidev/parser/fs'
import MarkdownIt from 'markdown-it'
import { CHAPTER_COLORS, chapterColor } from './chapterColors.mjs'
import { isEnglish } from './isEnglish.mjs'
import { labelsFor } from './labels.mjs'

const THEME = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const IMAGE_TYPES = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
}
// The HTML contains all files itself, so that nothing is loaded while printing.
const dataUri = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`

const STYLES = ['theme', 'fonts', 'handout']
  .map(name => readFileSync(join(THEME, 'styles', `${name}.css`), 'utf8'))
  .join('\n')
  .replace(/url\('\.\.\/(assets\/fonts\/[^']+)'\)/g, (_, file) => `url('${dataUri(join(THEME, file), 'font/woff2')}')`)

// Red comes last: black on red is the weakest pair and hard to read in a
// black-and-white print.
const TILE_COLORS = [...CHAPTER_COLORS.filter(color => color !== 'red'), 'red']

// ------------------------------------------------------------------------- Deck

/** Entry file of the deck that a page belongs to: in its folder or one above it. */
export function findDeck(page) {
  let dir = dirname(resolve(page))
  while (true) {
    const entry = ['slides.md', 'deck/slides.md', 'slides/slides.md'].map(name => join(dir, name)).find(file => existsSync(file))
    if (entry || dir === dirname(dir))
      return entry
    dir = dirname(dir)
  }
}

// Slidev's parser goes on after an error in the YAML; the PDF would then silently
// lack the course or the kicker.
const yamlError = ({ frontmatterDoc } = {}) => frontmatterDoc?.errors[0]?.message.split('\n')[0].replace(/:$/, '')
const place = (file, line) => `${relative(process.cwd(), file)}:${line}  `

/** Settings of a deck, resolved as in Slidev, and its logo file (as in composables/useLogo.ts). */
export async function loadDeck(file) {
  const { headmatter, entry } = await load({ userRoot: dirname(file) }, file)
  const error = yamlError(entry.slides[0])
  if (error)
    throw new Error(`${place(file, 1)}${error}`)
  const { slidev } = JSON.parse(readFileSync(join(THEME, 'package.json'), 'utf8'))
  return {
    config: resolveConfig(headmatter, slidev),
    logo: ['svg', 'png', 'webp'].map(type => join(dirname(file), 'brand', `logo.${type}`)).find(logo => existsSync(logo)),
  }
}

// --------------------------------------------------------------------- Markdown

const md = new MarkdownIt({ html: true, linkify: true })
// Only addresses with https:// become links, not names such as README.md or app.py.
md.linkify.set({ fuzzyLink: false })
const escape = md.utils.escapeHtml

const OPEN_POINT = /^(\*\*|__|)(?:open points?|offene[rn]? punkte?)(?::\1|\1:)\s*/i
const TASK = /^\[([ x])\]\s+/i
// As on the slides; <br> as well, because a table cell has no other line break.
const ALLOWED_HTML = /^<(?:br|sub|sup|kbd)\s*\/?>$/i
const COMMENT = /<!--[\s\S]*?-->/g

// Takes "Open point:" and "[ ]" off the text before its inline Markdown is read.
md.core.ruler.after('block', 'handout_prefixes', ({ tokens }) => {
  tokens.forEach((token, i) => {
    // The first paragraph of a box or an item: container, paragraph_open, inline
    const container = tokens[i - 2]
    const prefix = { blockquote_open: OPEN_POINT, list_item_open: TASK }[container?.type]
    const match = token.type === 'inline' && prefix && token.content.match(prefix)
    if (!match)
      return
    const text = token.content.slice(match[0].length)
    if (prefix === TASK) {
      container.attrSet('class', 'task')
      container.meta = { ticked: match[1] !== ' ' }
      token.content = text
    }
    else {
      container.meta = { open: true }
      token.content = text.charAt(0).toUpperCase() + text.slice(1)
      // "Open points:" on a line of its own in front of a list
      if (!text)
        tokens[i - 1].hidden = tokens[i + 1].hidden = true
    }
  })
})

// A table with only centred columns becomes one token for the row of tiles.
md.core.ruler.push('handout_tiles', (state) => {
  const out = []
  let start = -1
  for (const token of state.tokens) {
    if (token.type === 'table_open')
      start = out.length
    out.push(token)
    if (token.type !== 'table_close')
      continue
    const table = out.slice(start)
    const rows = []
    for (const { type, children } of table) {
      if (type === 'tr_open')
        rows.push([])
      else if (type === 'inline')
        rows.at(-1).push(children)
    }
    if (rows.length > 1 && table.every(({ type, attrs }) => type !== 'th_open' || attrs?.some(([, value]) => value === 'text-align:center'))) {
      const tiles = new state.Token('tiles', '', 0)
      tiles.meta = { rows }
      tiles.map = table[0].map
      out.splice(start, table.length, tiles)
    }
  }
  state.tokens = out
})

Object.assign(md.renderer.rules, {
  blockquote_open: (tokens, i, options, { labels }) => tokens[i].meta?.open
    ? `<div class="box hof-plane hof-color-yellow">\n<span class="box__tag">${labels.openPoint}</span>\n`
    : '<div class="box hof-plane hof-color-soft">\n',
  blockquote_close: () => '</div>\n',
  list_item_open: (tokens, i, options, env, self) => {
    const { meta } = tokens[i]
    return self.renderToken(tokens, i, options) + (meta ? `<input type="checkbox" disabled${meta.ticked ? ' checked' : ''}>` : '')
  },
  tiles: (tokens, i, options, env, self) => {
    const [labels, titles, ...texts] = tokens[i].meta.rows
    const cell = (children, name) => children.length ? `<p${name}>${self.renderInline(children, options, env)}</p>\n` : ''
    const tiles = labels.map((label, n) => `<div class="tile hof-plane hof-color-${TILE_COLORS[n % TILE_COLORS.length]}">
${cell(label, ' class="tile__label"')}${cell(titles[n], ' class="tile__title"')}${texts.map(row => cell(row[n], '')).join('')}</div>\n`)
    // From five tiles on, three per row as in the agenda
    const columns = labels.length > 4 ? 3 : labels.length
    return `<div class="tiles" style="grid-template-columns: repeat(${columns}, minmax(0, 1fr))">\n${tiles.join('')}</div>\n`
  },
})

const plainText = children => children
  .map(({ type, content }) => (type === 'text' || type === 'code_inline' ? content : /break$|^<br/i.test(type + content) ? ' ' : ''))
  .join('')
  .replaceAll('\u00AD', '')

// ------------------------------------------------------------------------- Page

/**
 * The HTML of a handout. Throws an error with one line per problem in the page.
 * @param {string} source Markdown of the page
 * @param {string} file path of the page, for its images and for messages
 * @param {{ config: object, logo?: string }} deck result of loadDeck()
 */
export function renderHandout(source, file, { config, logo }) {
  const problems = []
  // Tokens within a table row have no line of their own, so the last known one counts.
  let line = 1
  const problem = text => problems.push(place(file, line) + text)

  // The page may replace settings of the deck in a frontmatter of its own.
  const [start] = parseSync(source, file).slides
  const { frontmatter = {}, contentStart = 0 } = start ?? {}
  if (yamlError(start))
    problem(yamlError(start))
  const languages = (frontmatter.lang ? [frontmatter.lang] : [config.lang, config.htmlAttrs?.lang]).filter(Boolean)
  const lang = languages.find(lang => isEnglish({ lang })) ?? languages[0] ?? 'de'
  const labels = labelsFor({ lang })
  const kicker = frontmatter.kicker ?? config.kicker
  const course = frontmatter.course ?? config.themeConfig?.course ?? config.title

  const env = { labels }
  const tokens = md.parse(source.replace(/^\uFEFF/, '').split(/\r?\n/).slice(contentStart).join('\n'), env)

  function embedImage(image) {
    const src = image.attrGet('src')
    const [path] = src.split(/[?#]/)
    const target = resolve(dirname(file), decodeURIComponent(path))
    const type = IMAGE_TYPES[extname(target).toLowerCase()]
    if (!image.content.trim())
      problem(`Image ${src} has no alternative text`)
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(src))
      problem(`Image ${src} is not a local file; save it next to the page`)
    else if (!existsSync(target))
      problem(`Image ${src} does not exist; the path is relative to the page`)
    else if (!type)
      problem(`Image ${src} has an unknown format; use ${Object.keys(IMAGE_TYPES).join(', ')}`)
    else
      image.attrSet('src', dataUri(target, type))
  }

  function checkHtml(token) {
    token.content = token.content.replace(COMMENT, '')
    const tag = token.content.match(/<[^/][^>]*>/g)?.find(tag => !ALLOWED_HTML.test(tag))
    if (tag)
      problem(`Replace the raw HTML ${tag} with Markdown`)
  }

  function adaptInline(children) {
    let deadLink = false
    for (const child of children) {
      if (child.type === 'image')
        embedImage(child)
      else if (child.type === 'html_inline')
        checkHtml(child)
      else if (child.type === 'link_open')
        deadLink = !/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(child.attrGet('href'))
      // A link to another file of the repository leads nowhere in a PDF.
      if (deadLink && child.type.startsWith('link_'))
        Object.assign(child, { tag: 'em', attrs: null })
      if (child.type === 'link_close')
        deadLink = false
    }
  }

  const ids = new Map()
  let title
  let sections = 0
  tokens.forEach((token, i) => {
    if (token.map)
      line = contentStart + token.map[0] + 1
    if (token.type === 'heading_open') {
      const text = tokens[i + 1]
      if (token.tag === 'h1') {
        if (title)
          problem('Only one # Title per page; use ## for sections')
        title ??= text
      }
      if (token.tag === 'h2')
        token.attrSet('class', `hof-color-${chapterColor(sections++)}`)
      // The same address as on GitHub, for links within the page
      const slug = plainText(text.children).trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replaceAll(' ', '-')
      const count = ids.get(slug) ?? 0
      ids.set(slug, count + 1)
      token.attrSet('id', count ? `${slug}-${count}` : slug)
    }
    else if (token.type === 'inline') {
      adaptInline(token.children)
    }
    else if (token.type === 'tiles') {
      token.meta.rows.flat().forEach(adaptInline)
    }
    else if (token.type === 'html_block') {
      checkHtml(token)
    }
    else if (token.type === 'fence' && /^mermaid\b/.test(token.info.trim())) {
      problem('Mermaid diagrams do not print; export the diagram as SVG and include it as an image')
    }
  })
  if (!title)
    problems.push(`${place(file, 1)}The page has no title; start it with # Title`)
  if (problems.length)
    throw new Error(problems.join('\n'))

  // The title moves from the text into the title block.
  tokens.splice(tokens.indexOf(title) - 1, 3)
  const plainTitle = plainText(title.children).trim()
  const footer = [course, plainTitle].filter(Boolean).join(' · ')
  const paragraph = (name, text) => (text ? `<p class="${name}">${escape(String(text))}</p>\n` : '')

  return `<!doctype html>
<html lang="${escape(lang)}">
<head>
<meta charset="utf-8">
<title>${escape(plainTitle)}</title>
<style>
${STYLES}
:root { --handout-footer: "${footer.replace(/[\\"<\n]/g, c => `\\${c.codePointAt(0).toString(16)} `)}"; }
</style>
</head>
<body>
<header class="cover">
<div class="motif" aria-hidden="true">
<div class="motif__area hof-plane hof-color-blue"></div>
<div class="motif__bar hof-plane hof-color-green"></div>
<div class="motif__square hof-plane hof-color-red hof-multiply"></div>
</div>
<img class="cover__logo" src="${logo ? dataUri(logo, IMAGE_TYPES[extname(logo)]) : dataUri(join(THEME, 'assets', 'logo-placeholder.svg'), IMAGE_TYPES['.svg'])}" alt="${logo ? 'Hochschule Hof, University of Applied Sciences' : labels.logoPlaceholder}">
<div class="cover__text">
${paragraph('kicker', kicker)}<h1>${md.renderer.renderInline(title.children, md.options, env)}</h1>
${paragraph('course', course)}</div>
</header>
<main>
${md.renderer.render(tokens, md.options, env)}</main>
</body>
</html>
`
}
