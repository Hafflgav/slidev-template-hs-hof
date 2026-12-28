/**
 * Same order as the tiles on the university's home page.
 * @type {('yellow' | 'green' | 'red' | 'blue')[]}
 */
export const CHAPTER_COLORS = ['yellow', 'green', 'red', 'blue']

/** @param {number} index */
export const chapterColor = index => CHAPTER_COLORS[index % CHAPTER_COLORS.length]
