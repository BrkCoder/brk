/**
 * The site's pages besides Home, in the order the design's navigation lists them.
 * `draft` pages still carry placeholder copy: see `src/lib/drafts.ts`.
 */
export const PAGES = [
  { id: 'about', label: 'About', href: '/about/', draft: false },
  { id: 'blog', label: 'Blog', href: '/blog/', draft: true },
  { id: 'beyond-code', label: 'Beyond code', href: '/beyond-code/', draft: true },
  { id: 'mind-games', label: 'Mind games', href: '/mind-games/', draft: true },
] as const

export type PageId = (typeof PAGES)[number]['id']

export const HOME_HREF = '/'
