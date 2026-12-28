/**
 * Is the deck in English? Slidev has two settings for this in the headmatter,
 * `lang` and `htmlAttrs.lang`. The theme already sets `htmlAttrs.lang` to German,
 * so either of the two counts if it names English.
 * @param {{ lang?: string, htmlAttrs?: { lang?: string } }} config
 */
export function isEnglish(config) {
  return [config.lang, config.htmlAttrs?.lang].some(lang => /^en\b/i.test(lang ?? ''))
}
