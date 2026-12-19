/** The site's pages besides Home, in the order the design's navigation lists them. */
export const PAGES = [
  { id: 'about', label: 'About', href: '/about/' },
  { id: 'blog', label: 'Blog', href: '/blog/' },
  { id: 'beyond-code', label: 'Beyond code', href: '/beyond-code/' },
  { id: 'mind-games', label: 'Mind games', href: '/mind-games/' },
] as const

export type PageId = (typeof PAGES)[number]['id']

export const HOME_HREF = '/'
