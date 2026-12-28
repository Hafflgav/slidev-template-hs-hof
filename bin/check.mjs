#!/usr/bin/env node
// Checks slide sources against the rules of the theme. Needs no browser.
// Usage: hof-slides-check [slides.md] [--self]
// --self also checks the theme itself; only useful in the template repository.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { load } from '@slidev/parser/fs'

const THEME = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const self = args.includes('--self')
const entry = resolve(args.find(a => !a.startsWith('--')) ?? 'slides.md')
const deckDir = dirname(entry)

const errors = []
const hints = []
const report = list => (file, line, rule, msg) => list.push({ file, line, text: `${relative(process.cwd(), file)}:${line}  [${rule}] ${msg}` })
const error = report(errors)
const hint = report(hints)

// Code blocks (also indented or with ~~~), comments and inline code do not count
// as slide content. They are replaced with spaces, so that the line numbers stay
// correct.
const blank = (text, re) => text.replace(re, m => m.replace(/[^\n]/g, ' '))
// Code block with indentation (1), fence (2, 3), info string (4) and content (5).
// A list marker before the fence, as in "- ```bash", counts as indentation. The
// closing fence uses the same character, is at least as long and indented at most
// three columns deeper; a deeper one is content. matchAll only finds top-level
// blocks; a block in a ````md example stays content.
const FENCE = /^([ \t]*(?:(?:[-*+]|\d+[.)])[ \t]+)?)(([`~])\3{2,})[ \t]*([^\n]*)\n([\s\S]*?)^\1? {0,3}\2\3*[ \t]*$/gm
const sanitize = src => blank(blank(blank(src, FENCE), /<!--[\s\S]*?-->/g), /`[^`\n]*`/g)
const lineOf = (text, index) => text.slice(0, index).split('\n').length
const names = (dir, re) => (existsSync(dir) ? readdirSync(dir).filter(f => re.test(f)).map(f => basename(f).replace(re, '')) : [])
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
const pascal = tag => tag.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase())

function slidevBuiltins() {
  for (const base of [deckDir, THEME]) {
    try {
      const pkg = createRequire(join(base, 'noop.js')).resolve('@slidev/client/package.json')
      return names(join(dirname(pkg), 'builtin'), /\.(?:vue|ts)$/)
    }
    catch {}
  }
  return []
}

const ALLOWED_TAGS = new Set(['template', 'component', 'slot', 'transition', 'transition-group', 'keep-alive', 'sub', 'sup', 'kbd'])
// Vue renders these names as HTML elements; it resolves other lowercase names such as <card> as components.
const HTML_TAGS = new Set('a abbr address area article aside audio b base bdi bdo blockquote body br button canvas caption center cite code col colgroup data datalist dd del details dfn dialog div dl dt em embed fieldset figcaption figure font footer form h1 h2 h3 h4 h5 h6 head header hgroup hr html i iframe img input ins label legend li link main map mark marquee math menu meta meter nav noscript object ol optgroup option output p picture pre progress q rp rt ruby s samp script search section select small source span strong style summary svg table tbody td textarea tfoot th thead time title tr track u ul var video wbr'.split(' '))
const COMPONENTS = new Set([
  ...names(join(THEME, 'components'), /\.vue$/),
  ...names(join(deckDir, 'components'), /\.vue$/),
  ...slidevBuiltins(),
  'Transition', 'TransitionGroup', 'KeepAlive', 'Teleport', 'Suspense', 'Component', 'Slot', 'Template',
])
// A complete opening tag, also across several lines. Quoted attribute values may
// contain ">", for example title="A -> B".
const TAG = /<([A-Za-z][\w-]*)(?=[\s/>])(?:"[^"]*"|'[^']*'|[^<>"'])*>/g
const ATTR = /(?<![-\w:@#])(:?[\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
const SPACING = /^(?:margin|padding|width|height|min|max|gap|align|justify|grid|flex|order)/i
const COLOR_NAMES = 'slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white|transparent|current'
// UnoCSS also knows text-red, text-red-5, text-violet6, color-#f00 and variants such as hover:.
const COLOR_UTILITY = new RegExp(String.raw`^(?:[\w-]+:)*!?(?:text|bg|border(?:-[trblxy])?|from|via|to|fill|stroke|ring|outline|accent|decoration|divide|shadow|caret|placeholder|c|color)-(?:\[.+\]|#[0-9a-f]{3,8}|(?:${COLOR_NAMES})(?:-?\d{1,3})?(?:\/\d+)?)$`, 'i')
// Three-digit values only count with a letter, so that numbers such as #101 are not reported.
const HEX = String.raw`#(?:[0-9a-f]{8}|[0-9a-f]{6}|(?=[0-9]*[a-f])[0-9a-f]{3,4})`
// In theme files, every colour literal counts.
const COLOR_LITERAL = new RegExp(String.raw`(?<![\w&/])${HEX}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(`, 'i')
// In slides, a value only counts if all of it is a colour (unlike "Room #101").
const COLOR_VALUE = new RegExp(String.raw`^\s*(?:${HEX}|(?:rgba?|hsla?|oklch|oklab|lab|lch)\(.*\))\s*$`, 'i')

function lucideIcons() {
  try {
    const file = createRequire(join(THEME, 'noop.js')).resolve('@iconify-json/lucide/icons.json')
    const set = JSON.parse(readFileSync(file, 'utf8'))
    return new Set([...Object.keys(set.icons), ...Object.keys(set.aliases ?? {})])
  }
  catch {
    return null
  }
}
const ICONS = lucideIcons()

const OPTIONS = {
  color: { layouts: ['section', 'hero', 'interactive'], values: ['yellow', 'green', 'red', 'blue'] },
  side: { layouts: ['hero', 'content-image'], values: ['left', 'right'] },
  fit: { layouts: ['content-image'], values: ['cover', 'contain'] },
  leftIsGood: { layouts: ['goodbad'], values: [true, false] },
}
const CARD_COLORS = ['soft', 'yellow', 'green', 'red', 'blue']

// Rough character budgets for a title of two lines. Only a hint: longer titles
// stay on the slide too, but the text never shrinks, so it is better to shorten or
// split them.
const TITLE_BUDGET = { cover: 44, closing: 30, section: 50, subsection: 60, hero: 90, interactive: 100, 'content-image': 60 }
const DEFAULT_TITLE_BUDGET = 90
const LIST_LIMIT = { compare: 4, 'content-image': 4, goodbad: 4 }
const DEFAULT_LIST_LIMIT = 5
const LIST_ITEM = /^(?:[-*+]|\d+[.)])\s/
const CODE_LIMIT = 12
// Characters per line of code, in a column and at full width.
const CODE_LINE_LIMIT = { compare: 40, goodbad: 40, 'content-image': 40 }
const DEFAULT_CODE_LINE_LIMIT = 80
const TABLE_LIMIT = 7
const PIE_LIMIT = 4

function resourceExists(url) {
  const [chapter, ...rest] = url.replace(/^\/resources\//, '').split('/')
  if (!chapter || !rest.length)
    return false
  const decoded = rest.map((part) => {
    try { return decodeURIComponent(part) }
    catch { return part }
  })
  const file = join(deckDir, 'chapter', chapter, 'resources', ...decoded)
  return existsSync(file.normalize('NFC')) || existsSync(file.normalize('NFD'))
}
function checkResource(file, line, url) {
  if (url?.startsWith('/resources/') && !resourceExists(url.split(/[?#]/)[0]))
    error(file, line, 'resources-missing', `${url} does not exist; expected in chapter/<chapter>/resources/`)
}
function checkClasses(file, line, value) {
  for (const cls of String(value ?? '').split(/\s+/).filter(Boolean)) {
    if (COLOR_UTILITY.test(cls))
      error(file, line, 'no-style-override', `Colour class "${cls}" is not allowed; colours come from layouts and color options`)
  }
  checkIcons(file, line, value)
}
// UnoCSS writes icons as i-lucide-name or i-lucide:name, optionally with ?mask, ?bg or ?auto.
const ICON_CLASS = /(?:^|\s)(i-lucide[-:]([\w-]+?)(?:\?(?:mask|bg|auto))?)(?=\s|$)/g
function checkIcons(file, line, value) {
  for (const [, icon, name] of String(value ?? '').matchAll(ICON_CLASS)) {
    if (ICONS && !ICONS.has(name))
      error(file, line, 'unknown-icon', `Icon ${icon} does not exist; names at https://lucide.dev/icons`)
  }
}
// Card and interactive use icon as a class; without the prefix, the area stays empty.
function checkIconOption(file, line, value) {
  const icon = String(value ?? '').trim()
  if (!/^i-lucide[-:][\w-]+(?:\?(?:mask|bg|auto))?$/.test(icon))
    error(file, line, 'unknown-icon', `Write icon "${value}" as a full class, for example i-lucide-pencil`)
  else
    checkIcons(file, line, icon)
}
// As in Slidev: absolute paths, @/ relative to the deck, otherwise values that
// start with . or contain / without a leading @. Everything else is a package name.
function themePath(name) {
  if (typeof name !== 'string')
    return null
  if (name.startsWith('/'))
    return name
  if (name.startsWith('@/'))
    return resolve(deckDir, name.slice(2))
  if (name.startsWith('.') || (!name.startsWith('@') && name.includes('/')))
    return resolve(deckDir, name)
  return null
}
function checkStyle(file, line, value) {
  for (const [, prop] of String(value).matchAll(/([a-z-]+)\s*:/gi)) {
    if (!SPACING.test(prop.replace(/-/g, '')))
      error(file, line, 'no-style-override', `Use style only for spacing and size, not for "${prop}"`)
  }
}

const data = await load({ userRoot: deckDir }, entry)
const allowedLayouts = new Set(['default', ...names(join(THEME, 'layouts'), /\.vue$/), ...names(join(deckDir, 'layouts'), /\.vue$/)])
const layoutList = [...allowedLayouts].sort().join(', ')
const demoCoverage = new Map()

for (const md of Object.values(data.markdownFiles)) {
  for (const e of md.errors ?? []) error(md.filepath, e.row + 1, 'parse', e.message)
}

// With a wrong theme path, Slidev builds without errors, only without layouts and colours.
const theme = data.headmatter?.theme
const themeDir = themePath(theme)
if (themeDir && !existsSync(themeDir)) {
  const line = readFileSync(entry, 'utf8').split('\n').findIndex(l => /^theme\s*:/.test(l)) + 1
  error(entry, line || 1, 'theme-missing', `Theme ${theme} does not exist. The path is relative to ${basename(entry)}; if it is correct, repeat the installation`)
}

for (const file of Object.keys(data.markdownFiles)) {
  const raw = readFileSync(file, 'utf8')
  const clean = sanitize(raw)

  for (const m of clean.matchAll(TAG)) {
    const [whole, tag] = m
    const at = lineOf(clean, m.index)
    if (/^[A-Z]/.test(tag) || tag.includes('-') || (!HTML_TAGS.has(tag) && !ALLOWED_TAGS.has(tag) && COMPONENTS.has(pascal(tag)))) {
      const known = tag.startsWith('v-') || /^lucide-/i.test(tag) || /^Lucide[A-Z]/.test(tag) || COMPONENTS.has(pascal(tag))
      if (!known)
        error(file, at, 'unknown-component', `<${tag}> does not exist. Theme components: ${names(join(THEME, 'components'), /\.vue$/).filter(n => !n.startsWith('Hof')).join(', ')}`)
    }
    else if (!ALLOWED_TAGS.has(tag)) {
      error(file, at, 'no-raw-html', `Replace <${tag}> with a component or Markdown`)
    }
    for (const a of whole.matchAll(ATTR)) {
      const name = a[1].replace(/^:/, '')
      const value = a[2] ?? a[3]
      if (name === 'style') {
        checkStyle(file, at, value)
      }
      else if (name === 'class') {
        checkClasses(file, at, value)
      }
      else if (name === 'icon') {
        if (pascal(tag) === 'Card' && !a[1].startsWith(':'))
          checkIconOption(file, at, value)
        else
          checkIcons(file, at, value)
      }
      else if (COLOR_VALUE.test(value.replace(/^'(.*)'$/, '$1'))) {
        error(file, at, 'no-hardcoded-color', `Colour value in ${name}="${value}"; colours come from the theme`)
      }
      if (name === 'src')
        checkResource(file, at, value)
      if (pascal(tag) === 'Card' && name === 'color' && !a[1].startsWith(':') && !CARD_COLORS.includes(value))
        error(file, at, 'invalid-option', `Card color="${value}" does not exist. Allowed: ${CARD_COLORS.join(', ')}`)
    }
    if (tag === 'Figure' && !/\balt\s*=/.test(whole))
      error(file, at, 'image-alt', '<Figure> needs alt (purely decorative: alt="")')
  }

  for (const m of clean.matchAll(/!\[([^\]]*)\]\(\s*([^)\s]+)/g)) {
    const at = lineOf(clean, m.index)
    if (!m[1].trim())
      error(file, at, 'image-alt', 'Markdown image without alt text')
    if (m[2].startsWith('/resources/'))
      error(file, at, 'resources-path', 'Markdown images with /resources/… break the build; use <Figure src="/resources/…" alt="…"></Figure>')
  }

  // MDC attributes such as [word]{.text-red-500} or {style="color: blue"}.
  for (const m of clean.matchAll(/(?<!\{)\{([^{}\n]+)\}(?!\})/g)) {
    const attrs = m[1].trim()
    if (!/^[.#]|\b(?:class|style)\s*=/.test(attrs))
      continue
    const at = lineOf(clean, m.index)
    checkClasses(file, at, [...attrs.matchAll(/(?:^|\s)\.([\w:!/#[\]-]+)/g)].map(c => c[1]).join(' '))
    for (const s of attrs.matchAll(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) checkStyle(file, at, s[1] ?? s[2])
    for (const c of attrs.matchAll(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) checkClasses(file, at, c[1] ?? c[2])
  }

  // Mermaid takes colours from style, classDef, linkStyle and init directives.
  for (const m of raw.matchAll(FENCE)) {
    if (!/^mermaid\b/.test(m[4]))
      continue
    m[5].split('\n').forEach((line, i) => {
      if ((/^\s*(?:style|classDef|linkStyle)\b/.test(line) || line.includes('%%{')) && (COLOR_LITERAL.test(line) || /\b(?:fill|stroke|color|background)\s*:/i.test(line)))
        error(file, lineOf(raw, m.index) + 1 + i, 'no-hardcoded-color', 'Colours in Mermaid diagrams come from the theme (setup/mermaid.ts)')
    })
  }
}

// Frontmatter values of a src: import belong to the importing slide.
function at(slide, key) {
  const stub = slide.importChain?.at(-1)
  if (stub && key !== undefined && stub.frontmatter?.[key] !== undefined)
    return [stub.filepath, stub.start + 1]
  return [slide.source.filepath, slide.source.start + 1]
}

let hasSections = false
let agendaAt = null
for (const slide of data.slides) {
  const fm = slide.frontmatter ?? {}
  const layout = fm.layout ?? (slide.index === 0 ? 'cover' : 'default')
  const raw = slide.content ?? ''
  const content = sanitize(raw)
  if (layout === 'section')
    hasSections = true
  if (/<Agenda\b/.test(content))
    agendaAt ??= at(slide)

  if (!allowedLayouts.has(layout))
    error(...at(slide, 'layout'), 'sanctioned-layout', `Layout "${layout}" does not exist. Allowed: ${layoutList}`)
  for (const [key, option] of Object.entries(OPTIONS)) {
    if (fm[key] !== undefined && option.layouts.includes(layout) && !option.values.includes(fm[key]))
      error(...at(slide, key), 'invalid-option', `${key}: ${fm[key]} does not exist for ${layout}. Allowed: ${option.values.join(', ')}`)
  }
  for (const [key, value] of Object.entries(fm)) {
    if (key === 'class')
      checkClasses(...at(slide, key), value)
    else if (key === 'icon')
      (layout === 'interactive' ? checkIconOption : checkIcons)(...at(slide, key), value)
    else if (typeof value === 'string' && COLOR_VALUE.test(value))
      error(...at(slide, key), 'no-hardcoded-color', `Colour value in ${key}: ${value}; colours come from the theme`)
  }
  if (fm.image && fm.imageAlt === undefined)
    error(...at(slide, 'image'), 'image-alt', 'image needs imageAlt (purely decorative: imageAlt: "")')
  if (fm.diagram && fm.diagramAlt === undefined)
    error(...at(slide, 'diagram'), 'image-alt', 'diagram needs diagramAlt')
  checkResource(...at(slide, 'image'), fm.image)
  checkResource(...at(slide, 'diagram'), fm.diagram)

  const title = content.match(/^#\s+(.+)$/m)?.[1]?.replace(/[*_]|&shy;/g, '').trim()
  if (title) {
    if (/<br\s*\/?>/i.test(title))
      error(...at(slide), 'heading-single-line', 'Write the title without a forced line break')
    const length = [...title].length
    const budget = TITLE_BUDGET[layout] ?? DEFAULT_TITLE_BUDGET
    if (length > budget)
      hint(...at(slide), 'title-length', `Title with ${length} characters; for ${layout}, about ${budget} fit into two lines`)
  }

  // Items per list, following CommonMark: an item left of the open item's content
  // is another item of the same list, any other is a nested item. Indented lines and
  // text that follows directly belong to the open item, and blank lines between
  // items do not split the list. Thematic breaks as well as code and formula blocks
  // ($$) left of the content end it.
  const listLimit = LIST_LIMIT[layout] ?? DEFAULT_LIST_LIMIT
  const fences = new Map([...raw.matchAll(FENCE)].map(m => [lineOf(raw, m.index) - 1, m[1].length]))
  let run = 0
  let offset = 0
  let gap = false
  let nested = false
  content.split('\n').concat('#').forEach((line, i) => {
    const indent = line.length - line.trimStart().length
    const rule = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/.test(line)
    // In content, fence lines are only spaces; their indentation is in fences.
    const block = rule || (fences.has(i) ? fences.get(i) < offset : indent < offset && /^ {0,3}\$\$/.test(line))
    const empty = !line.trim() && !block
    const item = !rule && line.match(/^ {0,3}(?:[-*+]|\d+[.)])[ \t]+/)
    if (item && (!run || indent < offset)) {
      run++
      offset = item[0].length
    }
    else if (run && !empty && !block && (indent >= offset || (!gap && !/^(?:#|::\w+::|<|\||>)/.test(line)))) {
      nested ||= indent >= offset && LIST_ITEM.test(line.trimStart())
    }
    else if (!empty) {
      if (run > listLimit)
        hint(...at(slide), 'list-length', `List with ${run} items; at most ${listLimit} for ${layout}, otherwise split it across two slides`)
      run = 0
      offset = 0
    }
    gap = empty
  })
  if (nested)
    hint(...at(slide), 'list-length', 'Avoid nested items; a separate slide or list is better')

  const lineLimit = CODE_LINE_LIMIT[layout] ?? DEFAULT_CODE_LINE_LIMIT
  for (const m of raw.matchAll(FENCE)) {
    const info = m[4]
    const lines = m[5].split('\n').slice(0, -1)
    if (/^mermaid\b/.test(info)) {
      const slices = /^\s*pie\b/m.test(m[5]) ? lines.filter(l => /^\s*"[^"]*"\s*:\s*[\d.]+/.test(l)).length : 0
      if (slices > PIE_LIMIT)
        hint(...at(slide), 'pie-slices', `Pie chart with ${slices} slices; the theme has colours for ${PIE_LIMIT}, more are hard to tell apart`)
      continue
    }
    // Magic Move shows every inner code block as a step of its own.
    const steps = /^(?:md|markdown) magic-move\b/.test(info) ? [...m[5].matchAll(FENCE)].map(s => s[5].split('\n').slice(0, -1)) : [lines]
    const tallest = Math.max(0, ...steps.map(s => s.length))
    if (tallest > CODE_LIMIT)
      hint(...at(slide), 'code-length', `Code block with ${tallest} lines; from ${CODE_LIMIT + 1} on, it runs under the footer`)
    const longest = Math.max(0, ...steps.flat().map(l => [...l].length))
    if (longest > lineLimit)
      hint(...at(slide), 'code-length', `Line of code with ${longest} characters; at most about ${lineLimit} for ${layout}, otherwise it does not fit into the code block`)
  }
  const rows = content.split('\n').filter(l => /^\s*\|/.test(l) && !/^\s*\|[\s:|-]+\|?\s*$/.test(l)).length - 1
  if (rows > TABLE_LIMIT)
    hint(...at(slide), 'table-length', `Table with ${rows} rows; from ${TABLE_LIMIT + 1} on, it runs under the footer`)

  if (layout === 'closing') {
    const contact = content.split(/^::contact::\s*$/m)[1]?.split(/^::\w+::\s*$/m)[0] ?? ''
    if (contact.split(/\n\s*\n/).some(p => p.trim().split('\n').filter(l => l.trim()).length > 1))
      hint(...at(slide), 'contact-lines', 'Separate contact lines with blank lines, otherwise they run into one line')
  }

  if (self) {
    const comments = [...(slide.source.raw ?? '').matchAll(/<!--([\s\S]*?)-->/g)].map(m => m[1]).join(' ')
    const complete = ['REQUIRED', 'OPTIONAL', 'LIMIT', 'USE'].every(label => comments.includes(`${label}:`))
    demoCoverage.set(layout, (demoCoverage.get(layout) ?? false) || complete)
  }
}
if (agendaAt && !hasSections)
  hint(...agendaAt, 'agenda-empty', 'Agenda without chapters: a chapter starts with a slide in the layout section')

if (self) {
  const dirs = ['styles', 'layouts', 'components', 'composables', 'utils', 'global', 'setup'].map(d => join(THEME, d)).filter(existsSync)
  const sources = [...dirs.flatMap(walk), join(THEME, 'global-top.vue')].filter(f => /\.(?:css|vue|ts|mjs)$/.test(f) && existsSync(f))
  const tokensFile = join(THEME, 'styles', 'theme.css')
  const literalFiles = [tokensFile, join(THEME, 'setup', 'mermaid.ts'), join(THEME, 'setup', 'shiki.ts')]
  const defined = new Set([...readFileSync(tokensFile, 'utf8').matchAll(/(?:^|[\s;{])(--hof-[\w-]+)\s*:/g)].map(m => m[1]))
  for (const file of sources) {
    const code = blank(blank(readFileSync(file, 'utf8'), /\/\*[\s\S]*?\*\//g), /<!--[\s\S]*?-->/g)
    for (const m of code.matchAll(/var\(\s*(--hof-[\w-]+)/g)) {
      if (!defined.has(m[1]))
        error(file, lineOf(code, m.index), 'token-defined', `${m[1]} is not defined in styles/theme.css`)
    }
    if (!literalFiles.includes(file)) {
      code.split('\n').forEach((line, i) => {
        if (COLOR_LITERAL.test(line))
          error(file, i + 1, 'hex-only-in-tokens', 'Colour values belong in styles/theme.css')
      })
    }
  }

  for (const layout of names(join(THEME, 'layouts'), /\.vue$/).filter(l => l !== 'default')) {
    if (!demoCoverage.has(layout))
      error(entry, 1, 'demo-coverage', `Layout ${layout} has no demo slide`)
    else if (!demoCoverage.get(layout))
      error(entry, 1, 'demo-coverage', `Demo slide for ${layout} without a complete REQUIRED/OPTIONAL/LIMIT/USE block`)
  }

  // A local logo file must be documented, and there must be no copy of the logo
  // outside deck/brand.
  const provenance = join(THEME, 'docs', 'logo-provenance.json')
  const documented = existsSync(provenance) ? JSON.parse(readFileSync(provenance, 'utf8')).files.map(d => d.sha256) : []
  const sha = f => createHash('sha256').update(readFileSync(f)).digest('hex')
  const brandDir = join(deckDir, 'brand')
  for (const name of existsSync(brandDir) ? readdirSync(brandDir).filter(f => /^logo\./.test(f)) : []) {
    const hash = sha(join(brandDir, name))
    if (!documented.includes(hash))
      error(join(brandDir, name), 1, 'logo-provenance', `Provenance not documented in docs/logo-provenance.json (sha256 ${hash})`)
  }
  // Only folders that never reach the repository or the package are skipped.
  const SKIP_ROOT = /^(?:\.git|\.gstack|\.slidev|dist|deck\/brand|deck\/dist|deck\/\.slidev|[^/]*-export)$/
  const repoFiles = dir => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name)
    if (e.isDirectory())
      return e.name === 'node_modules' || SKIP_ROOT.test(relative(THEME, full).split(sep).join('/')) ? [] : repoFiles(full)
    return e.isFile() ? [full] : []
  })
  for (const file of repoFiles(THEME)) {
    if (statSync(file).size < 5e6 && documented.includes(sha(file)))
      error(file, 1, 'logo-copy', 'Copy of the university\'s logo outside deck/brand; it must not go into the repository without approval')
  }
}

const byPlace = (a, b) => a.file.localeCompare(b.file) || a.line - b.line
for (const e of errors.sort(byPlace)) console.error(e.text)
for (const h of hints.sort(byPlace)) console.log(`Hint: ${h.text}`)
console.log(`${Object.keys(data.markdownFiles).length} file(s), ${data.slides.length} slide(s), ${errors.length} error(s), ${hints.length} hint(s)`)
process.exit(errors.length ? 1 : 0)
