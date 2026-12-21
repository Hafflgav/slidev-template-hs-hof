import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

function check(...args) {
  const result = spawnSync(process.execPath, ['bin/check.mjs', ...args], { cwd: root, encoding: 'utf8' })
  const out = result.stdout + result.stderr
  const rules = [...out.matchAll(/\[([\w-]+)\]/g)].map(m => m[1])
  return { status: result.status, out, rules, count: rule => rules.filter(r => r === rule).length }
}

test('the example deck passes the check with --self', () => {
  const r = check('deck/slides.md', '--self')
  assert.equal(r.status, 0, r.out)
  assert.deepEqual(r.rules, [], r.out)
})

test('allowed content triggers nothing', () => {
  // Numbers and anchors in the text, ~~~ and indented code blocks, components in
  // kebab-case, "i<n" in the text, sub/sup/kbd, four items twice on compare, lists
  // with continuation lines, #101 as a value, valid icons, a fence in a fence
  const r = check('test/fixtures/false-positives/slides.md')
  assert.equal(r.status, 0, r.out)
  assert.deepEqual(r.rules, [], r.out)
})

test('detects rule violations', () => {
  const r = check('test/fixtures/errors/slides.md')
  assert.equal(r.status, 1, r.out)
  const expected = {
    // 8 on the first content slide; also text-red-5, text-violet6, color-#ff0000, a
    // class after title="A -> B" and two MDC attributes
    'no-style-override': 14,
    // Card and hero with color "orange", also <card> in kebab-case
    'invalid-option': 3,
    'unknown-component': 1,
    'no-raw-html': 2,
    'resources-missing': 2,
    'image-alt': 1,
    // ```mermaid and ``` mermaid with a space
    'no-hardcoded-color': 2,
    'sanctioned-layout': 1,
    // Typo, missing prefix in <Card> and <card>, unknown in the frontmatter
    'unknown-icon': 4,
  }
  for (const [rule, n] of Object.entries(expected))
    assert.equal(r.count(rule), n, `${rule}\n${r.out}`)
  // An error in the frontmatter of a src: import belongs to the importing file.
  assert.match(r.out, /errors\/slides\.md:\d+\s+\[sanctioned-layout\]/)
})

test('detects a wrong theme path', () => {
  // Slidev treats ./path, path/without/dot and @/path as paths, not as package names.
  for (const file of ['slides.md', 'no-dot.md', 'project.md']) {
    const r = check(`test/fixtures/theme-path/${file}`)
    assert.equal(r.status, 1, r.out)
    assert.match(r.out, new RegExp(`theme-path/${file.replace('.', '\\.')}:2\\s+\\[theme-missing\\]`))
  }
})

test('reports hints without failing', () => {
  const r = check('test/fixtures/hints/slides.md')
  assert.equal(r.status, 0, r.out)
  const expected = {
    // Long titles are only a hint, also on the title and closing slides
    'title-length': 2,
    'agenda-empty': 1,
    // Six items with continuation lines; five items in a column of compare
    'list-length': 2,
    // 13 lines; 56 characters in a column of compare
    'code-length': 2,
    'table-length': 1,
    'contact-lines': 1,
    'pie-slices': 1,
  }
  for (const [rule, n] of Object.entries(expected))
    assert.equal(r.count(rule), n, `${rule}\n${r.out}`)
})
