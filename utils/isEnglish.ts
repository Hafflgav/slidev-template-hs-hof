/**
 * Ist der Foliensatz englisch? Slidev kennt dafür `lang` und `htmlAttrs.lang` in
 * den Kopfzeilen. `htmlAttrs.lang` steht durch das Theme schon auf Deutsch,
 * deshalb zählt jede der beiden Angaben, die Englisch nennt.
 */
export function isEnglish(config: { lang?: string, htmlAttrs?: { lang?: string } }) {
  return [config.lang, config.htmlAttrs?.lang].some(lang => /^en\b/i.test(lang ?? ''))
}
