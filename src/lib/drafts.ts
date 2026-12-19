import { PAGES, type PageId } from './routes.ts'

/**
 * Whether the draft pages (Blog, Beyond code, Mind games) are part of this
 * build: always in the dev server, and in `npm run build:drafts`. The
 * production build leaves them out, and with them the links that lead there.
 */
export const SHOW_DRAFTS = import.meta.env.DEV || import.meta.env.MODE === 'drafts'

/** The pages this build includes, so navigation never links to a page that was left out. */
export const BUILT_PAGES = PAGES.filter((page) => SHOW_DRAFTS || !page.draft)

/** Whether this build includes the page, so a link to it can be shown or rerouted. */
export const isBuilt = (id: PageId) => BUILT_PAGES.some((page) => page.id === id)
