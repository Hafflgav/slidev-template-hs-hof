import { configs } from '@slidev/client'
import { isEnglish } from '../utils/isEnglish'

const LABELS = {
  de: {
    source: 'Quelle:',
    chapter: 'Kapitel',
    noChapters: 'Noch keine Kapitel. Ein Kapitel beginnt mit einer Folie im Layout section.',
    logoPlaceholder: 'Platzhalter für das Logo der Hochschule Hof',
  },
  en: {
    source: 'Source:',
    chapter: 'Chapter',
    noChapters: 'No chapters yet. A chapter starts with a slide in the section layout.',
    logoPlaceholder: 'Placeholder for the Hof University logo',
  },
}

/** Feste Texte des Themes, englisch in einem englischen Foliensatz, sonst deutsch. */
export const useLabels = () => LABELS[isEnglish(configs) ? 'en' : 'de']
