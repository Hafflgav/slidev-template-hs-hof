import assert from 'node:assert/strict'
import { test } from 'node:test'
import setup from '../setup/transformers.ts'

const [transform] = setup().pre

function run(source) {
  let result = source
  transform({ s: { original: source, overwrite: (_start, _end, content) => { result = content } } })
  return result
}

test('puts the body of a single-line Card between blank lines', () => {
  assert.equal(
    run('<Card title="A">Text with `code`.</Card>'),
    '<Card title="A">\n\nText with `code`.\n\n</Card>',
  )
})

test('accepts ">" in attribute values', () => {
  assert.equal(
    run('<Card title="Input -> output">Text.</Card>'),
    '<Card title="Input -> output">\n\nText.\n\n</Card>',
  )
  assert.equal(
    run('<Step label="Receipt > check">Step.</Step>'),
    '<Step label="Receipt > check">\n\nStep.\n\n</Step>',
  )
})

test('keeps the indentation, for example in a list item', () => {
  assert.equal(
    run('- Item\n  <Card title="A">Text.</Card>'),
    '- Item\n  <Card title="A">\n\n  Text.\n\n  </Card>',
  )
})

test('leaves lines with four columns of indentation unchanged', () => {
  const fourSpaces = '    <Card title="A">Text.</Card>'
  const tab = '\t<Step label="A">Text.</Step>'
  assert.equal(run(fourSpaces), fourSpaces)
  assert.equal(run(tab), tab)
})

test('leaves several components on one line unchanged', () => {
  const line = '<Card title="A">First.</Card><Card title="B">Second.</Card>'
  assert.equal(run(line), line)
})

test('leaves code blocks and other components unchanged', () => {
  const fenced = '```md\n<Card title="A">Text.</Card>\n```'
  const grid = '<CardGrid cols="3">Text</CardGrid>'
  assert.equal(run(fenced), fenced)
  assert.equal(run(grid), grid)
})

test('ends a code block only at a matching fence', () => {
  const longer = '````md\n```\n<Card title="A">Text.</Card>\n```\n````'
  const mixed = '```md\n~~~\n<Step label="A">Text.</Step>\n~~~\n```'
  assert.equal(run(longer), longer)
  assert.equal(run(mixed), mixed)
  // A longer closing fence ends the block too.
  assert.equal(
    run('```js\nx\n````\n<Card title="A">Text.</Card>'),
    '```js\nx\n````\n<Card title="A">\n\nText.\n\n</Card>',
  )
  // A fence indented four columns deeper is content, not the end.
  const nested = '```md\n- Step\n\n    ```bash\n    npm ci\n    ```\n<Card title="A">In the example.</Card>\n```'
  assert.equal(
    run(`${nested}\n<Card title="B">After it.</Card>`),
    `${nested}\n<Card title="B">\n\nAfter it.\n\n</Card>`,
  )
  // A fence right after the list marker opens a code block too.
  const inItem = '- ```md\n  <Card title="A">In the example.</Card>\n  ```'
  assert.equal(
    run(`${inItem}\n\n<Card title="B">After it.</Card>`),
    `${inItem}\n\n<Card title="B">\n\nAfter it.\n\n</Card>`,
  )
})
