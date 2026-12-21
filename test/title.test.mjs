import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanTitle } from '../utils/cleanTitle.ts'

test('removes emphasis', () => {
  assert.equal(cleanTitle('What makes a model **good**?'), 'What makes a model good?')
  assert.equal(cleanTitle('A *good* model'), 'A good model')
  assert.equal(cleanTitle('A _good_ model'), 'A good model')
})

test('keeps underscores in words and inline code', () => {
  assert.equal(cleanTitle('Variables in snake_case'), 'Variables in snake_case')
  assert.equal(cleanTitle('Constructors with `__init__`'), 'Constructors with __init__')
  assert.equal(cleanTitle('Managing `npm` packages'), 'Managing npm packages')
})

test('turns &shy; into a soft hyphen', () => {
  assert.equal(cleanTitle('Inter&shy;operability'), 'Inter\u00ADoperability')
})

test('accepts empty values and numbers', () => {
  assert.equal(cleanTitle(undefined), '')
  assert.equal(cleanTitle(2026), '2026')
})
