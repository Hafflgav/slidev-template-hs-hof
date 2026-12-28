import { computed } from 'vue'
import { useNav } from '@slidev/client'
import { CHAPTER_COLORS, chapterColor } from '../utils/chapterColors.mjs'
import { cleanTitle } from '../utils/cleanTitle'
import { useLabels } from './useLabels'

export type ChapterColor = 'yellow' | 'green' | 'red' | 'blue'

export interface Chapter {
  /** Slide number of the section layout */
  no: number
  /** Last slide number that belongs to the chapter */
  lastNo: number
  index: number
  title: string
  color: ChapterColor
}

/** Every slide with the layout `section` starts a chapter. */
export function useChapters() {
  const { slides } = useNav()
  const labels = useLabels()

  const chapters = computed<Chapter[]>(() => {
    const out: Chapter[] = []
    for (const route of slides.value as any[]) {
      const slide = route.meta?.slide
      const fm = slide?.frontmatter ?? {}
      if (fm.layout === 'section') {
        const index = out.length
        // Without a colour of its own, a chapter takes the one that follows the
        // previous chapter's, so that two chapters in a row never look the same.
        const previous = out.at(-1)?.color
        out.push({
          no: route.no,
          lastNo: route.no,
          index,
          title: cleanTitle(slide.title) || `${labels.chapter} ${index + 1}`,
          color: CHAPTER_COLORS.includes(fm.color) ? fm.color : chapterColor(previous ? CHAPTER_COLORS.indexOf(previous) + 1 : 0),
        })
      }
      else if (out.length) {
        out[out.length - 1].lastNo = route.no
      }
    }
    return out
  })

  return { chapters }
}
