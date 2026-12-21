// Slidev renders inline Markdown (`code`, **bold**, links) in the body of a
// component only if blank lines separate it from the tag. This step rewrites a
// single-line <Card>…</Card> accordingly before parsing, except in code blocks,
// so that slides can show component source code.
const BODY_TAGS = ['Card', 'Step']

// Quoted attribute values may contain ">", for example title="A -> B".
const ATTRS = String.raw`((?:\s+[^\s=>"'/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?)*)`
const SINGLE_LINE = new RegExp(String.raw`^([ \t]*)<(${BODY_TAGS.join('|')})${ATTRS}\s*>(.*)</\2>[ \t]*$`)
// A code block ends only at a fence of the same character that is at least as
// long as the opening one, has no info string and is indented at most three
// columns deeper; otherwise the line is content, such as an example within an
// example. An info string with backticks does not open a code block. A list
// marker in front, as in "- ```bash", counts as indentation.
const FENCE = /^([ \t]*(?:(?:[-*+]|\d+[.)])[ \t]+)?)(`{3,}|~{3,})(.*)$/

// From four columns of indentation, the body would become a code block after a blank line.
const columns = (indent: string) => [...indent].reduce((col, ch) => (ch === '\t' ? col + 4 - (col % 4) : col + 1), 0)

function wrapComponentBody(ctx: { s: { original: string, overwrite: (start: number, end: number, content: string) => void } }) {
  const source = ctx.s.original
  if (!source)
    return
  const lines = source.split('\n')
  let fence = ''
  let fenceColumns = 0
  let changed = false
  for (let i = 0; i < lines.length; i++) {
    const marker = lines[i].match(FENCE)
    if (!fence && marker && !(marker[2][0] === '`' && marker[3].includes('`'))) {
      fence = marker[2]
      fenceColumns = columns(marker[1])
      continue
    }
    if (fence) {
      if (marker && marker[2][0] === fence[0] && marker[2].length >= fence.length && !marker[3].trim() && columns(marker[1]) < fenceColumns + 4)
        fence = ''
      continue
    }
    const match = lines[i].match(SINGLE_LINE)
    if (!match)
      continue
    const [, indent, tag, attrs, body] = match
    // Several components on one line stay as they are.
    if (!body.trim() || columns(indent) >= 4 || new RegExp(`</?${tag}\\b`).test(body))
      continue
    lines[i] = `${indent}<${tag}${attrs}>\n\n${indent}${body.trim()}\n\n${indent}</${tag}>`
    changed = true
  }
  if (changed)
    ctx.s.overwrite(0, source.length, lines.join('\n'))
}

export default () => ({ pre: [wrapComponentBody] })
