import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isEnglish } from '../utils/isEnglish.mjs'

// Unless the deck sets it, htmlAttrs.lang is German because of the theme.
const htmlAttrs = { lang: 'de' }

test('a deck without a setting is German', () => {
  assert.equal(isEnglish({ htmlAttrs }), false)
  assert.equal(isEnglish({ lang: 'de', htmlAttrs }), false)
  assert.equal(isEnglish({}), false)
})

test('English counts from lang and from htmlAttrs.lang', () => {
  assert.equal(isEnglish({ lang: 'en', htmlAttrs }), true)
  assert.equal(isEnglish({ htmlAttrs: { lang: 'en' } }), true)
  assert.equal(isEnglish({ lang: 'de', htmlAttrs: { lang: 'en' } }), true)
  assert.equal(isEnglish({ htmlAttrs: { lang: 'en-GB' } }), true)
})

test('other languages do not count as English', () => {
  assert.equal(isEnglish({ lang: 'enm', htmlAttrs }), false)
  assert.equal(isEnglish({ lang: 'fr', htmlAttrs }), false)
})
