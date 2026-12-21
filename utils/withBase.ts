/**
 * Vite does not rewrite paths from the frontmatter. Without the prefix, they
 * would lead nowhere on a sub-path such as /repo-name/.
 */
export function withBase(path?: string) {
  if (!path || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(path))
    return path
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}
