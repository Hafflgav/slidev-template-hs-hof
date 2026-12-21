import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isEnglish } from '../utils/isEnglish.ts'

// Ohne eigene Angabe steht htmlAttrs.lang durch das Theme auf Deutsch.
const htmlAttrs = { lang: 'de' }

test('ein Foliensatz ist ohne Angabe deutsch', () => {
  assert.equal(isEnglish({ htmlAttrs }), false)
  assert.equal(isEnglish({ lang: 'de', htmlAttrs }), false)
  assert.equal(isEnglish({}), false)
})

test('Englisch gilt aus lang und aus htmlAttrs.lang', () => {
  assert.equal(isEnglish({ lang: 'en', htmlAttrs }), true)
  assert.equal(isEnglish({ htmlAttrs: { lang: 'en' } }), true)
  assert.equal(isEnglish({ lang: 'de', htmlAttrs: { lang: 'en' } }), true)
  assert.equal(isEnglish({ htmlAttrs: { lang: 'en-GB' } }), true)
})

test('andere Sprachen gelten nicht als Englisch', () => {
  assert.equal(isEnglish({ lang: 'enm', htmlAttrs }), false)
  assert.equal(isEnglish({ lang: 'fr', htmlAttrs }), false)
})
