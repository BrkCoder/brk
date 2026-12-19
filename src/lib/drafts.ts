/**
 * Whether the draft pages (About, Blog, Beyond code, Mind games) are part of
 * this build: always in the dev server, and in `npm run build:drafts`. The
 * production build leaves them out, and with them the links that lead there.
 */
export const SHOW_DRAFTS = import.meta.env.DEV || import.meta.env.MODE === 'drafts'
