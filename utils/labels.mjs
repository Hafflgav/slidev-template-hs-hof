import { isEnglish } from './isEnglish.mjs'

const LABELS = {
  de: {
    source: 'Quelle:',
    chapter: 'Kapitel',
    noChapters: 'Noch keine Kapitel. Ein Kapitel beginnt mit einer Folie im Layout section.',
    logoPlaceholder: 'Platzhalter für das Logo der Hochschule Hof',
    openPoint: 'Offen',
  },
  en: {
    source: 'Source:',
    chapter: 'Chapter',
    noChapters: 'No chapters yet. A chapter starts with a slide in the section layout.',
    logoPlaceholder: 'Placeholder for the Hof University logo',
    openPoint: 'Open',
  },
}

/**
 * Fixed texts of the theme, in English in an English deck, otherwise in German.
 * @param {{ lang?: string, htmlAttrs?: { lang?: string } }} config
 */
export const labelsFor = config => LABELS[isEnglish(config) ? 'en' : 'de']
