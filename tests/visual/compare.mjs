/**
 * Compares the build in ./dist, with the draft pages included, against the
 * exported design.
 *
 *   npm run compare
 *
 * The export is a board of five pages: Profile site (Home), Blog, Beyond code,
 * About and Mind games. Each is a bundle of its own inside the board's bundle;
 * they are unpacked to tests/visual/output/reference-<page>.html and each is
 * compared with its page in the build.
 *
 * For each page, viewport width and motion preference it loads both, freezes
 * them at the same instant, and checks three things:
 *
 *   1. pixels      full-page screenshots must be identical
 *   2. styles      every element under #top must have the same computed styles
 *                  and the same box
 *   3. hover       hovered elements must look and compute the same
 *
 * The build departs from the export in three places on purpose. The design's
 * stylesheet declares these effects, but the export never shows them (its
 * inline styles and its scrolling wrapper get in the way). Here they are
 * live, and the checks assert the intended behaviour instead of equality:
 *
 *   - scroll reveals play as elements enter the viewport
 *   - a work card's border turns accent on hover
 *   - an experience row pads in by 20px on hover, with a mouse or trackpad
 *     only; on touch it just highlights
 *
 * The build also has content the export lacks: the featured project card,
 * marked data-not-in-design. It is hidden while the two pages are compared, so
 * the rest must still match, and it is checked on its own.
 *
 * Some wording follows the CV, not the export: the page title, the hero's
 * intro line, the stats, the work cards, the Stack section and the Experience
 * rows. So the reference is
 * the export with that text re-filled from the build. The words come from the
 * app, while the layout and styling still come from the export and are
 * compared exactly.
 *
 * The draft pages go further the same way. Their export declares hover effects
 * that its inline styles override, so it never shows them: accent card and
 * button borders, row insets (mouse and trackpad only), accent row numbers,
 * hobby letters, chip borders and timeline dots. The build makes them live,
 * and the hover checks assert them.
 *
 * Mind games is interactive. Beyond its first frame (the countdown), each
 * state is compared too: the riddle open, each hint, a guess, the answer, and
 * each age filter. So is About: the avatar shown and hidden again, and each
 * chapter of the origin story and each interest.
 *
 * Links between pages differ by design: the export's "About.dc.html" is the
 * build's "/about/", and so on (LINK_MAP).
 *
 * Screenshots, diffs and labelled side-by-sides go to tests/visual/output.
 * Exits non-zero if anything else differs, beyond a few pixels of one-step
 * antialiasing noise (see AA_MAX_PIXELS).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import pixelmatch from 'pixelmatch'
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import { preview } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const outDir = path.join(root, 'tests/visual/output')
const exportPath = path.join(root, 'design/Barak Inbal — Dev Profile.html')
const referenceUrl = (slug) => pathToFileURL(path.join(outDir, `reference-${slug}.html`)).href

/**
 * `COMPARE_ONLY=mind-games npm run compare` compares only the named pages
 * (comma-separated slugs), and skips Home's build-only checks unless Home is
 * among them. `COMPARE_STATES=guess,answer` limits the interactive pages to those states.
 */
const ONLY = process.env.COMPARE_ONLY?.split(',').filter(Boolean)
const ONLY_STATES = process.env.COMPARE_STATES?.split(',').filter(Boolean)

const WIDTHS = [1440, 390]
const MODES = ['motion', 'reduced']
/** Device pixel ratio. `COMPARE_SCALE=2 npm run compare` checks the high-DPI canvas path. */
const SCALE = Number(process.env.COMPARE_SCALE ?? 1)

/**
 * Antialiasing noise that still passes: up to AA_MAX_PIXELS pixels, each off by
 * at most one step (of 255) in a channel. Chrome sometimes antialiases an SVG
 * edge, such as Mind games' stars and dashed circles, a step differently from
 * one paint to the next; the export differs from itself this way too. Anything
 * larger, or any size change, still fails. `COMPARE_STRICT=1` allows none.
 */
const STRICT = process.env.COMPARE_STRICT === '1'
const AA_MAX_DELTA = 1
const AA_MAX_PIXELS = 32

/** Whether a pixel diff passes: identical, or within the antialiasing allowance. */
function pixelsPass(pixels) {
  if (!pixels.sameSize) return false
  if (pixels.differing === 0) return true
  return !STRICT && pixels.maxDelta <= AA_MAX_DELTA && pixels.differing <= AA_MAX_PIXELS
}

/** How a pixel diff reads in the log. */
function describePixels(pixels) {
  if (pixels.differing === 0) return '0 pixels differ'
  const noise = pixelsPass(pixels) ? ', within the antialiasing allowance' : ''
  return `${pixels.differing} pixels differ (max channel delta ${pixels.maxDelta})${noise}`
}
/** Virtual time at which both pages are frozen: every entrance has finished. */
const FREEZE_MS = 5000
const FRAME_MS = 1000 / 60

/**
 * Computed-style differences that are intended, as "element property" ->
 * "export vs build". The wrapper clips instead of scrolling so that the
 * reveals track the viewport.
 */
const INTENDED_STYLES = new Map([
  ['page overflow-x', 'hidden vs clip'],
  ['page overflow-y', 'auto vs visible'],
  // The same change, as the browser reports it under the logical properties.
  ['page overflow-inline', 'hidden vs clip'],
  ['page overflow-block', 'auto vs visible'],
])

/**
 * Attribute differences that are intended on Home, as export -> build, in the
 * "id|href|aria-label|aria-hidden" form the snapshot records. The export's
 * "Download CV" only scrolls to the footer; the build downloads the CV.
 */
const HOME_INTENDED_ATTRS = new Map([
  ['|#cv||', '|/Bari_Inbal_Full_Stack_CV.pdf||'],
])

/** The export's links between pages, and where they lead in the build. */
const LINK_MAP = new Map([
  ['Main.dc.html', '/'],
  ['About.dc.html', '/about/'],
  ['Blog.dc.html', '/blog/'],
  ['Beyond.dc.html', '/beyond-code/'],
  ['Games.dc.html', '/mind-games/'],
])

/** Home's elements that reveal on scroll, one per section that uses the effect. */
const HOME_REVEALS = [
  '#work > div:first-child',
  '#work article[data-not-in-design]',
  '#work article:not([data-not-in-design]) + article',
  '#stack > div:nth-of-type(2) > div:nth-child(1)',
  '#experience > h2',
  '#experience > div:nth-of-type(3)',
  '#contact > h2',
  '#contact > a',
]

/**
 * Elements to hover, by selectors that hold in both DOMs. `over` is where the
 * pointer goes. `intended` lists values the build must show where the export
 * shows something else; those hovers are not compared pixel for pixel.
 */
const HOME_HOVERS = [
  { name: 'logo link', target: 'header > a' },
  { name: 'nav link', target: 'header nav a:nth-child(1)' },
  { name: 'nav page link', target: 'header nav a[href="/blog/"], header nav a[href="Blog.dc.html"]' },
  { name: 'nav contact button', target: 'header nav a:last-child' },
  { name: 'hero primary button', target: 'section:first-of-type a[href^="mailto:"]' },
  { name: 'hero secondary button', target: 'section:first-of-type a:not([href^="mailto:"])' },
  { name: 'all-repos link', target: '#work > div:first-child a' },
  {
    name: 'work card',
    target: '#work article:not([data-not-in-design])',
    over: '#work article:not([data-not-in-design]) h3',
    intended: { 'border-top-color': 'rgb(255, 91, 46)' },
  },
  { name: 'work card link', target: '#work article:not([data-not-in-design]) a' },
  {
    name: 'experience row',
    target: '#experience > div:nth-of-type(1)',
    over: '#experience > div:nth-of-type(1) h3',
    intended: { 'padding-left': '20px', 'padding-right': '20px' },
  },
  { name: 'contact email', target: '#contact > a' },
  { name: 'footer link', target: '#contact footer a:nth-child(1)' },
]

/** The accent, as the browser reports a computed colour. */
const ACCENT = 'rgb(255, 91, 46)'
const accentBorder = { 'border-top-color': ACCENT }
const inset = { 'padding-left': '20px', 'padding-right': '20px' }
// A border colour defaults to the text colour, so an element without a border reports it turning too.
const accentText = { color: ACCENT, 'border-top-color': ACCENT }

/** Hovers the four draft pages share: their header and footer. */
const SHELL_HOVERS = [
  { name: 'logo link', target: 'header > a' },
  { name: 'nav link', target: 'header nav a:nth-child(1)' },
  { name: 'nav contact button', target: 'header nav a:last-child' },
  { name: 'footer link', target: 'footer a:nth-child(1)' },
]

/** Opens the Mind games riddle: runs the countdown out. */
const openRiddle = async (page) => {
  await page.evaluate(([frames, frameMs]) => window.__stepFrames(frames, frameMs), [Math.round(13000 / FRAME_MS), FRAME_MS])
  await page.waitForTimeout(200)
}
const click = (name) => async (page) => {
  await page.getByRole('button', { name }).click()
  await page.waitForTimeout(150)
}
const clickTab = (name) => async (page) => {
  await page.getByRole('tab', { name }).click()
  await page.waitForTimeout(150)
}
/** Runs the script-driven animation (About's portrait lens) on by `ms`. */
const runFrames = (ms) => async (page) => {
  await page.evaluate(([frames, frameMs]) => window.__stepFrames(frames, frameMs), [Math.round(ms / FRAME_MS), FRAME_MS])
}

/**
 * The pages to compare. `board` is the page's title on the export's board,
 * `path` where the build serves it, `root` the page's outermost element on
 * each side.
 */
const PAGES = [
  {
    slug: 'home',
    board: 'Profile site',
    path: '/',
    root: { reference: '#top', build: '#top' },
    intendedAttrs: HOME_INTENDED_ATTRS,
    hovers: HOME_HOVERS,
    reveals: HOME_REVEALS,
    touchRow: '#experience > div',
  },
  {
    slug: 'blog',
    board: 'Blog',
    path: '/blog/',
    root: { reference: '.sc-host > div', build: '#root > div' },
    hovers: [
      ...SHELL_HOVERS,
      { name: 'latest post card', target: 'main > a:first-child', over: 'main > a:first-child h2', intended: accentBorder },
      { name: 'latest post arrow', target: 'main > a:first-child > span', stylesOnly: 'the card lifts its accent border into the crop' },
      { name: 'post row', target: 'main > a:nth-of-type(2)', over: 'main > a:nth-of-type(2) span:nth-child(2)', intended: inset },
    ],
    reveals: ['main > a:nth-of-type(3)', 'main > a:last-child'],
    touchRow: 'main > a:nth-of-type(2)',
  },
  {
    slug: 'beyond-code',
    board: 'Beyond code',
    path: '/beyond-code/',
    root: { reference: '.sc-host > div', build: '#root > div' },
    hovers: [
      ...SHELL_HOVERS,
      { name: 'project card', target: 'main section:nth-of-type(1) article', over: 'main section:nth-of-type(1) article h3', intended: accentBorder },
      { name: 'hobby card', target: 'main section:nth-of-type(2) article', over: 'main section:nth-of-type(2) article h3', intended: accentBorder },
      { name: 'hobby letter', target: 'main section:nth-of-type(2) article > div', over: 'main section:nth-of-type(2) article h3', intended: accentText },
      { name: 'interest chip', target: 'main li', intended: accentBorder },
    ],
    reveals: ['main section:nth-of-type(2) article', 'main section:nth-of-type(3) ul'],
  },
  {
    slug: 'about',
    board: 'About',
    path: '/about/',
    root: { reference: '.sc-host > div', build: '#root > div' },
    hovers: [
      // This page's buttons turn their border accent, the header's Contact button too.
      ...SHELL_HOVERS.map((hover) => (hover.name === 'nav contact button' ? { ...hover, intended: accentBorder } : hover)),
      // One frame after the freeze first: the lens reads the card's position each frame, and the last one ran mid fade-in.
      { name: 'portrait lens', target: 'main section:first-child > div:first-child > div:first-child > div:first-child', prepare: runFrames(FRAME_MS) },
      { name: 'avatar button', target: 'main section:first-child button', intended: accentBorder },
      { name: 'project card', target: 'main section:first-child > a', over: 'main section:first-child > a strong', intended: accentBorder },
      { name: 'project arrow', target: 'main section:first-child > a > span', over: 'main section:first-child > a strong', stylesOnly: 'the card lifts its accent border into the crop' },
      { name: 'chapter link', target: 'main nav a:nth-child(2)', intended: accentBorder },
      { name: 'origin tab', target: '#origin [role="tab"]:nth-child(2)', intended: accentBorder },
      { name: 'rule card', target: '#philosophy li:nth-child(2)', over: '#philosophy li:nth-child(2) > span:last-child', intended: accentBorder },
      { name: 'rule number', target: '#philosophy li:nth-child(2) > span:first-child', over: '#philosophy li:nth-child(2) > span:last-child', intended: accentText },
      { name: 'interest tab', target: '#interests [role="tab"]:nth-child(2)', intended: accentBorder },
      { name: 'riddles link', target: '#interests a' },
      { name: 'get in touch button', target: 'main section:last-child a' },
    ],
    reveals: ['main section:first-child > a', '#philosophy li:last-child', 'main section:last-child a'],
    // The page's states after its first frame, each reached from a fresh load.
    states: [
      { name: 'avatar', steps: [click('Show my avatar'), runFrames(2000)] },
      { name: 'avatar-off', steps: [click('Show my avatar'), runFrames(2000), click('Show the real me'), runFrames(2000)] },
      { name: 'origin-high-school', steps: [clickTab(/High school/)] },
      { name: 'origin-service', steps: [clickTab(/Service and university/)] },
      { name: 'origin-looking-back', steps: [clickTab(/Looking back/)] },
      { name: 'origin-childhood', steps: [clickTab(/Looking back/), clickTab(/Childhood/)] },
      { name: 'topic-mathematics', steps: [clickTab(/Mathematics/)] },
      { name: 'topic-science', steps: [clickTab(/Science/)] },
      { name: 'topic-riddles', steps: [clickTab(/Science/), clickTab(/Riddles and puzzles/)] },
    ],
  },
  {
    slug: 'mind-games',
    board: 'Mind games',
    path: '/mind-games/',
    root: { reference: '.sc-host > div', build: '#root > div' },
    hovers: [
      // This page's buttons turn their border accent, the header's Contact button too.
      ...SHELL_HOVERS.map((hover) => (hover.name === 'nav contact button' ? { ...hover, intended: accentBorder } : hover)),
      { name: 'age filter', target: 'main [role="group"] button:nth-child(2)', intended: accentBorder },
      { name: 'past riddle card', target: 'main section:nth-of-type(2) a', over: 'main section:nth-of-type(2) a h3', intended: accentBorder },
      { name: 'hint button', target: 'main section:first-child button:first-child', prepare: openRiddle, intended: accentBorder },
      { name: 'guess button', target: 'main section:first-child button:last-child', prepare: openRiddle },
    ],
    reveals: [],
    // The page's states after its first frame, each reached from a fresh load.
    states: [
      { name: 'open', steps: [openRiddle] },
      { name: 'hint-1', steps: [openRiddle, click(/Use hint 1/)] },
      { name: 'hint-2', steps: [openRiddle, click(/Use hint 1/), click(/Use hint 2/)] },
      { name: 'hint-3', steps: [openRiddle, click(/Use hint 1/), click(/Use hint 2/), click(/Use hint 3/)] },
      { name: 'guess', steps: [openRiddle, click('I have a guess')] },
      { name: 'answer', steps: [openRiddle, click('I have a guess'), click('Reveal the answer')] },
      { name: 'answer-after-hint', steps: [openRiddle, click(/Use hint 1/), click('I have a guess'), click('Reveal the answer')] },
      { name: 'play-again', steps: [openRiddle, click(/Use hint 1/), click('I have a guess'), click('Reveal the answer'), click('Play again')] },
      { name: 'filter-kids', steps: [openRiddle, click('Kids')] },
      { name: 'filter-teens', steps: [openRiddle, click('Teens')] },
      { name: 'filter-adults', steps: [openRiddle, click('Adults')] },
    ],
  },
]

/**
 * Replaces requestAnimationFrame and performance.now with a clock that only
 * advances when the test steps it, so script-driven animation (the count-up,
 * the dot field) is identical run to run.
 */
function installVirtualClock() {
  let now = 0
  let nextId = 0
  const queue = new Map()
  // Intervals too (the Mind games countdown), so they tick with the frames.
  const intervals = new Map()
  window.setInterval = (callback, ms = 0, ...args) => {
    const every = Math.max(1, Number(ms) || 0)
    intervals.set(++nextId, { callback, every, due: now + every, args })
    return nextId
  }
  window.clearInterval = (id) => {
    intervals.delete(id)
  }
  window.requestAnimationFrame = (callback) => {
    queue.set(++nextId, callback)
    return nextId
  }
  window.cancelAnimationFrame = (id) => {
    queue.delete(id)
  }
  performance.now = () => now
  window.__stepFrames = (count, frameMs) => {
    for (let i = 0; i < count; i++) {
      now += frameMs
      for (const [id, interval] of [...intervals]) {
        while (intervals.get(id) === interval && interval.due <= now) {
          interval.due += interval.every
          interval.callback(...interval.args)
        }
      }
      const callbacks = [...queue.values()]
      queue.clear()
      for (const callback of callbacks) callback(now)
    }
  }
}

/**
 * Sets aside what the build adds beyond the design, so the rest can be compared
 * like for like. It runs before the page renders: hiding the additions after a
 * first paint would slide the layers below them by a fraction of a pixel, and
 * the browser would reuse their old rasters instead of drawing them afresh.
 */
function hideAdditions() {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync('[data-not-in-design] { display: none !important }')
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
}

/**
 * Pins every time-based CSS animation to the same moment, and jumps running
 * transitions to their end. Scroll-driven animations are left alone.
 */
function freezeCssAnimations(atMs) {
  for (const animation of document.getAnimations()) {
    if (animation instanceof CSSTransition) {
      animation.finish()
    } else if (animation.timeline instanceof DocumentTimeline && animation instanceof CSSAnimation) {
      animation.pause()
      animation.currentTime = atMs
    }
  }
}

/** Every element under the page's root: its text, its box, and all of its computed styles. */
function snapshotDom(rootSelector) {
  const round = (n) => Math.round(n * 100) / 100
  // CSS Modules rename keyframes (_pulse_1eiss_21); map them back to compare.
  const plainName = (value) => value.replace(/_([A-Za-z]+)_[a-z0-9]+_\d+/g, '$1')
  // Two wrappers exist on one side only, and neither may affect rendering:
  // - the design runtime puts each {{value}} it injects in an unstyled
  //   <span class="sc-interp"> (tooling, not design), read here as plain text;
  // - the build groups its sections in an unstyled <main> landmark, read here
  //   as if its children sat directly in #top.
  const isWrapper = (node) => node.nodeType === Node.ELEMENT_NODE && node.classList.contains('sc-interp')
  // Content the build adds beyond the design is hidden for the comparison and skipped here.
  const childElements = (el) => [...el.children]
    .filter((child) => !child.hasAttribute('data-not-in-design'))
    .flatMap((child) => (child.tagName === 'MAIN' ? [...child.children] : [child]))
  const out = []
  const walk = (el, trail) => {
    const style = getComputedStyle(el)
    const styles = {}
    for (const prop of style) {
      // Custom properties are naming, not rendering: the build has its own tokens.
      if (prop.startsWith('--')) continue
      const value = style.getPropertyValue(prop)
      styles[prop] = prop === 'animation-name' ? plainName(value) : value
    }
    const rect = el.getBoundingClientRect()
    out.push({
      trail,
      // Joined without a separator: React may split one run of text into several nodes.
      text: [...el.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE || isWrapper(n))
        .map((n) => (isWrapper(n) ? n.textContent : n.nodeValue))
        .join(''),
      attrs: ['id', 'href', 'aria-label', 'aria-hidden'].map((a) => el.getAttribute(a)).join('|'),
      box: [round(rect.x), round(rect.y + window.scrollY), round(rect.width), round(rect.height)].join(' '),
      styles,
    })
    childElements(el)
      .filter((child) => !isWrapper(child))
      .forEach((child, i) => walk(child, `${trail} > ${child.tagName.toLowerCase()}:nth-child(${i + 1})`))
  }
  walk(document.querySelector(rootSelector), 'page')
  return {
    elements: out,
    page: {
      title: document.title,
      lang: document.documentElement.lang,
      bodyBackground: getComputedStyle(document.body).backgroundColor,
      bodyMargin: getComputedStyle(document.body).margin,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
    },
  }
}

/** Stretches the viewport to the whole document, so one screenshot covers the page. */
async function stretchViewport(page, width) {
  // From a normal height first: a page whose content shrank would otherwise
  // stay as tall as the viewport its min-height: 100vh last saw.
  await page.setViewportSize({ width, height: 900 })
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  await page.setViewportSize({ width, height })
  await page.waitForTimeout(250)
}

/**
 * Brings a page back to rest after an interaction: pointer away, animations
 * frozen, viewport re-fitted. The resize comes after the freeze on purpose: it
 * makes Chrome paint everything afresh. Otherwise a layer last drawn mid-way
 * through a scale or blur can keep that raster after its animation has ended.
 */
async function settle(page, width) {
  await page.mouse.move(0, 0)
  await page.waitForTimeout(100)
  await page.evaluate(freezeCssAnimations, FREEZE_MS)
  await stretchViewport(page, width)
}

/** Opens a page, frozen at FREEZE_MS, with the viewport stretched to the whole document. */
async function openFrozen(browser, url, width, mode, rootSelector) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: SCALE,
    reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console error: ${message.text()}`)
  })
  await page.addInitScript(installVirtualClock)
  await page.addInitScript(hideAdditions)
  await page.goto(url)
  await page.waitForSelector(`${rootSelector} h1`)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => document.fonts.status === 'loaded')

  // One tall viewport, so a single screenshot covers the page without scrolling.
  await stretchViewport(page, width)

  await page.evaluate(([frames, frameMs]) => window.__stepFrames(frames, frameMs), [Math.round(FREEZE_MS / FRAME_MS), FRAME_MS])
  await page.evaluate(freezeCssAnimations, FREEZE_MS)
  await page.waitForTimeout(150)
  return { context, page, problems }
}

function readPng(buffer) {
  return PNG.sync.read(buffer)
}

/** Pads an image to the given size so differently sized screenshots can still be diffed. */
function padTo(png, width, height) {
  if (png.width === width && png.height === height) return png
  const padded = new PNG({ width, height })
  padded.data.fill(0)
  PNG.bitblt(png, padded, 0, 0, png.width, png.height, 0, 0)
  return padded
}

/** Counts pixels that differ at all, and writes a diff image marking each one. */
function diffImages(aBuffer, bBuffer) {
  const a0 = readPng(aBuffer)
  const b0 = readPng(bBuffer)
  const width = Math.max(a0.width, b0.width)
  const height = Math.max(a0.height, b0.height)
  const a = padTo(a0, width, height)
  const b = padTo(b0, width, height)
  const diff = new PNG({ width, height })
  pixelmatch(a.data, b.data, diff.data, width, height, { threshold: 0, includeAA: true })

  let differing = 0
  let maxDelta = 0
  for (let i = 0; i < a.data.length; i += 4) {
    const delta = Math.max(
      Math.abs(a.data[i] - b.data[i]),
      Math.abs(a.data[i + 1] - b.data[i + 1]),
      Math.abs(a.data[i + 2] - b.data[i + 2]),
      Math.abs(a.data[i + 3] - b.data[i + 3]),
    )
    if (delta > 0) differing++
    if (delta > maxDelta) maxDelta = delta
  }
  return {
    differing,
    maxDelta,
    total: width * height,
    sameSize: a0.width === b0.width && a0.height === b0.height,
    sizes: `${a0.width}x${a0.height} vs ${b0.width}x${b0.height}`,
    image: PNG.sync.write(diff),
  }
}

/** The snapshot's attrs with the export's page links mapped to the build's. */
function mapLinks(attrs) {
  const parts = attrs.split('|')
  if (LINK_MAP.has(parts[1])) parts[1] = LINK_MAP.get(parts[1])
  return parts.join('|')
}

/** Lists where two DOM snapshots disagree, setting aside the intended differences. */
function diffSnapshots(reference, build, intendedAttrs = new Map()) {
  const findings = []
  const intended = []
  for (const key of Object.keys(reference.page)) {
    if (reference.page[key] !== build.page[key]) findings.push(`page.${key}: ${reference.page[key]} vs ${build.page[key]}`)
  }
  if (reference.elements.length !== build.elements.length) {
    findings.push(`element count: ${reference.elements.length} vs ${build.elements.length}`)
  }
  const count = Math.min(reference.elements.length, build.elements.length)
  for (let i = 0; i < count; i++) {
    const a = reference.elements[i]
    const b = build.elements[i]
    if (a.trail !== b.trail) {
      findings.push(`structure: ${a.trail} vs ${b.trail}`)
      break
    }
    for (const key of ['text', 'attrs', 'box']) {
      if (a[key] === b[key]) continue
      if (key === 'attrs' && intendedAttrs.get(a.attrs) === b.attrs) intended.push(`${a.trail} attrs: ${a.attrs} vs ${b.attrs}`)
      else if (key === 'attrs' && mapLinks(a.attrs) === b.attrs) continue
      else findings.push(`${a.trail} ${key}: ${JSON.stringify(a[key])} vs ${JSON.stringify(b[key])}`)
    }
    for (const prop of new Set([...Object.keys(a.styles), ...Object.keys(b.styles)])) {
      if (a.styles[prop] === b.styles[prop]) continue
      const difference = `${a.styles[prop]} vs ${b.styles[prop]}`
      if (INTENDED_STYLES.get(`${a.trail} ${prop}`) === difference) intended.push(`${a.trail} ${prop}: ${difference}`)
      else findings.push(`${a.trail} ${prop}: ${difference}`)
    }
  }
  // An intended difference that has gone missing is a regression too.
  for (const [key, difference] of INTENDED_STYLES) {
    if (!intended.includes(`${key}: ${difference}`)) findings.push(`expected ${key} to differ (${difference}), but it does not`)
  }
  for (const [from, to] of intendedAttrs) {
    if (!intended.some((entry) => entry.endsWith(`attrs: ${from} vs ${to}`))) findings.push(`expected attrs ${from} to become ${to}, but they did not`)
  }
  return { findings, intended, elements: count, properties: Object.keys(reference.elements[0].styles).length }
}

/** Renders the reference, the build and their diff next to each other, with captions. */
async function writeSideBySide(browser, name, width, caption) {
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;padding:24px;background:#1b1b1d;color:#e8e6e1;font:14px/1.4 system-ui,sans-serif}
    h1{font-size:16px;font-weight:600;margin:0 0 16px}
    main{display:flex;gap:24px;align-items:flex-start}
    figure{margin:0}
    figcaption{margin-bottom:8px;color:#b9b6ae}
    img{display:block;width:${width}px;outline:1px solid #3a3936}
  </style>
  <h1>${caption}</h1>
  <main>
    <figure><figcaption>Exported design (reference)</figcaption><img src="reference-${name}.png"></figure>
    <figure><figcaption>React build</figcaption><img src="build-${name}.png"></figure>
    <figure><figcaption>Difference (changed pixels in red)</figcaption><img src="diff-${name}.png"></figure>
  </main>`
  const file = path.join(outDir, `side-by-side-${name}.html`)
  await writeFile(file, html)
  const page = await browser.newPage({ viewport: { width: width * 3 + 96, height: 900 } })
  await page.goto(pathToFileURL(file).href)
  await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0))
  await page.screenshot({ path: path.join(outDir, `side-by-side-${name}.png`), fullPage: true })
  await page.close()
}

async function comparePages(browser, buildUrl, pageSpec, width, mode, state) {
  const name = [pageSpec.slug, width, mode, state?.name].filter(Boolean).join('-')
  const shots = {}
  const snapshots = {}
  const problems = []
  for (const [label, url] of [['reference', referenceUrl(pageSpec.slug)], ['build', new URL(pageSpec.path, buildUrl).href]]) {
    const opened = await openFrozen(browser, url, width, mode, pageSpec.root[label])
    if (state) {
      for (const step of state.steps) await step(opened.page)
      await settle(opened.page, width)
    }
    snapshots[label] = await opened.page.evaluate(snapshotDom, pageSpec.root[label])
    shots[label] = await opened.page.screenshot()
    problems.push(...opened.problems.map((problem) => `${label}: ${problem}`))
    await writeFile(path.join(outDir, `${label}-${name}.png`), shots[label])
    await opened.context.close()
  }
  const pixels = diffImages(shots.reference, shots.build)
  await writeFile(path.join(outDir, `diff-${name}.png`), pixels.image)
  const styles = diffSnapshots(snapshots.reference, snapshots.build, pageSpec.intendedAttrs)
  const motionLabel = mode === 'reduced' ? 'prefers-reduced-motion: reduce' : `motion on, frozen at ${FREEZE_MS / 1000}s`
  const stateLabel = state ? ` · state: ${state.name}` : ''
  await writeSideBySide(browser, name, width, `${pageSpec.board} · ${width}px wide · ${motionLabel}${stateLabel} · ${pixels.differing} of ${pixels.total} pixels differ`)
  return { name, pixels, styles, problems }
}

async function compareHovers(browser, buildUrl, pageSpec, width) {
  const watched = ['color', 'background-color', 'transform', 'border-top-color', 'padding-left', 'padding-right', 'opacity']
  const results = []
  for (const hover of pageSpec.hovers) {
    const seen = {}
    for (const [label, url] of [['reference', referenceUrl(pageSpec.slug)], ['build', new URL(pageSpec.path, buildUrl).href]]) {
      const { context, page } = await openFrozen(browser, url, width, 'motion', pageSpec.root[label])
      if (hover.prepare) {
        await hover.prepare(page)
        await settle(page, width)
      }
      const target = page.locator(hover.target).first()
      const box = await target.boundingBox()
      await page.locator(hover.over ?? hover.target).first().hover()
      await page.waitForTimeout(900) // let the hover transition finish
      await page.evaluate(([frames, frameMs]) => window.__stepFrames(frames, frameMs), [30, FRAME_MS])
      await page.waitForTimeout(100)
      const computed = await target.evaluate((el, props) => {
        const style = getComputedStyle(el)
        return Object.fromEntries(props.map((prop) => [prop, style.getPropertyValue(prop)]))
      }, watched)
      const margin = 16
      const shot = await page.screenshot({
        clip: { x: Math.max(0, box.x - margin), y: Math.max(0, box.y - margin), width: box.width + margin * 2, height: box.height + margin * 2 },
      })
      seen[label] = { computed, shot }
      await context.close()
    }
    const pixels = diffImages(seen.reference.shot, seen.build.shot)
    const intended = hover.intended ?? {}
    // Outside the intended properties the two must agree; inside them, the build must show the intended value.
    const problems = [
      ...watched
        .filter((prop) => !(prop in intended) && seen.reference.computed[prop] !== seen.build.computed[prop])
        .map((prop) => `${prop}: ${seen.reference.computed[prop]} vs ${seen.build.computed[prop]}`),
      ...Object.entries(intended)
        .filter(([prop, value]) => seen.build.computed[prop] !== value)
        .map(([prop, value]) => `${prop}: expected ${value}, got ${seen.build.computed[prop]}`),
    ]
    const slug = `${pageSpec.slug}-${hover.name.replace(/\W+/g, '-')}`
    await writeFile(path.join(outDir, `hover-${width}-${slug}-reference.png`), seen.reference.shot)
    await writeFile(path.join(outDir, `hover-${width}-${slug}-build.png`), seen.build.shot)

    if (hover.intended) {
      const shown = Object.entries(intended).map(([prop, value]) => `${prop} ${value}`).join(', ')
      results.push({ name: hover.name, ok: problems.length === 0, detail: `intended effect live (${shown}; export shows ${Object.keys(intended).map((prop) => seen.reference.computed[prop]).join(', ')})` })
    } else if (hover.stylesOnly) {
      // Something next to the element changes on purpose and shows in its crop; compare its computed styles only.
      results.push({ name: hover.name, ok: problems.length === 0, detail: `computed styles match (pixels not compared: ${hover.stylesOnly})` })
    } else {
      if (!pixelsPass(pixels)) problems.unshift(describePixels(pixels))
      results.push({ name: hover.name, ok: problems.length === 0, detail: describePixels(pixels) })
    }
    if (problems.length > 0) results.at(-1).detail = problems.join('; ')
  }
  return results
}

/**
 * Checks, in the build, that each element fades and rises in as it scrolls
 * into a normal-height viewport, and sits still with reduced motion.
 */
async function checkReveals(browser, buildUrl, pageSpec, width, mode) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  await page.goto(new URL(pageSpec.path, buildUrl).href)
  await page.waitForSelector(`${pageSpec.root.build} h1`)
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important }' })

  // Scrolls until `visible` pixels of the element show above the viewport's bottom edge.
  const stateAt = async (selector, visible) => {
    await page.evaluate(([selector, visible]) => {
      let top = 0
      for (let node = document.querySelector(selector); node; node = node.offsetParent) top += node.offsetTop
      window.scrollTo(0, top - window.innerHeight + visible)
    }, [selector, visible])
    await page.waitForTimeout(120)
    return page.evaluate((selector) => {
      const style = getComputedStyle(document.querySelector(selector))
      return { opacity: Number(style.opacity), shift: new DOMMatrixReadOnly(style.transform).m42 }
    }, selector)
  }

  const results = []
  for (const selector of pageSpec.reveals) {
    const entering = await stateAt(selector, 8)
    const settled = await stateAt(selector, 700)
    const atRest = (state) => state.opacity === 1 && state.shift === 0
    const ok = mode === 'reduced'
      ? atRest(entering) && atRest(settled)
      : entering.opacity < 0.9 && entering.shift > 0 && atRest(settled)
    const show = (state) => `opacity ${state.opacity.toFixed(2)}, shifted ${state.shift.toFixed(0)}px`
    results.push({ selector, ok, detail: `entering: ${show(entering)}; in view: ${show(settled)}` })
  }
  await context.close()
  return results
}

/**
 * Checks, in the build on an emulated touch phone, that tapping a row (on Home
 * an experience row) highlights it without the padding shift, so the row
 * keeps its height.
 */
async function checkTouchRow(browser, buildUrl, pageSpec) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto(new URL(pageSpec.path, buildUrl).href)
  await page.waitForSelector(`${pageSpec.root.build} h1`)
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important }' })

  const row = page.locator(pageSpec.touchRow).first()
  const read = () => row.evaluate((el) => {
    const style = getComputedStyle(el)
    return { height: el.getBoundingClientRect().height, padding: style.paddingLeft, background: style.backgroundColor }
  })
  await row.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await page.waitForTimeout(300)
  const before = await read()
  // Tap the row's title, in the middle of the row, away from its link targets.
  await row.locator('h3, span:nth-child(2)').first().tap()
  await page.waitForTimeout(600) // let the hover transition finish
  const after = await read()
  const finePointer = await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)
  await context.close()

  const highlighted = after.background === 'rgb(21, 21, 22)'
  const ok = !finePointer && highlighted && after.padding === '0px' && after.height === before.height
  return {
    ok,
    detail: `fine pointer: ${finePointer}; after tap: background ${after.background}, padding ${after.padding}, height ${before.height} -> ${after.height}`,
  }
}

/**
 * Checks the featured project card, which exists only in the build: its
 * screenshots load, its links point at the app, and nothing spills out of it.
 */
async function checkFeatured(browser, buildUrl, width) {
  const context = await browser.newContext({ viewport: { width, height: 1000 } })
  const page = await context.newPage()
  await page.goto(buildUrl)
  await page.waitForSelector('#top h1')
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important }' })
  const card = page.locator('#work article[data-not-in-design]')
  await card.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 120))
  // The screenshots load lazily; wait for the ones this width shows.
  await page.waitForFunction(() => {
    const shown = [...document.querySelectorAll('#work article[data-not-in-design] img')].filter((img) => img.offsetParent)
    return shown.length > 0 && shown.every((img) => img.complete && img.naturalWidth > 0)
  }, null, { timeout: 15000 }).catch(() => {})
  await page.waitForTimeout(400)

  const state = await card.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const images = [...el.querySelectorAll('img')].filter((img) => img.offsetParent)
    const inside = (node) => { const r = node.getBoundingClientRect(); return r.left >= box.left - 0.5 && r.right <= box.right + 0.5 }
    return {
      title: el.querySelector('h3')?.textContent,
      shown: images.length,
      loaded: images.filter((img) => img.complete && img.naturalWidth > 0).length,
      missingAlt: images.filter((img) => !img.alt).length,
      links: [...el.querySelectorAll('a')].map((a) => a.href),
      spills: [...el.querySelectorAll('*')].filter((node) => node.getBoundingClientRect().width > 0 && !inside(node)).length,
      pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
    }
  })
  await card.screenshot({ path: path.join(outDir, `featured-${width}.png`) })
  await context.close()

  const links = ['https://holly-grill.vercel.app/demo', 'https://holly-grill.vercel.app/']
  const ok = state.title === 'The Holy Grill' && state.shown > 0 && state.loaded === state.shown && state.missingAlt === 0
    && JSON.stringify(state.links) === JSON.stringify(links) && state.spills === 0 && state.pageOverflow <= 0
  return { ok, detail: `${state.loaded} of ${state.shown} screenshots loaded, ${state.links.length} links, ${state.spills} elements spilling out, page overflow ${state.pageOverflow}px` }
}

/** Clicks "Download CV" in the build and checks the browser saves the exact PDF from public/. */
async function checkCvDownload(browser, buildUrl) {
  const expected = await readFile(path.join(root, 'public/Bari_Inbal_Full_Stack_CV.pdf'))
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  await page.goto(buildUrl)
  await page.waitForSelector('#top h1')
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 10000 }),
    page.getByRole('link', { name: 'Download CV' }).click(),
  ])
  const saved = await readFile(await download.path())
  await context.close()
  const ok = download.suggestedFilename() === 'Bari_Inbal_Full_Stack_CV.pdf' && saved.equals(expected)
  return { ok, detail: `saved as ${download.suggestedFilename()}, ${saved.length} bytes, ${saved.equals(expected) ? 'identical to' : 'DIFFERENT from'} public/Bari_Inbal_Full_Stack_CV.pdf` }
}

/**
 * Reads, from the build, the text that follows the CV instead of the export:
 * the page title, the hero's intro line, the stats, the work cards, the Stack
 * section and the Experience rows.
 */
async function readContent(browser, buildUrl) {
  // With reduced motion the stats show their final numbers at once.
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(buildUrl)
  await page.waitForSelector('#experience h3')
  const content = await page.evaluate(() => {
    const text = (node) => node.textContent
    const marquee = [...document.querySelectorAll('#stack > div:first-child > div > span:nth-child(odd)')].map(text)
    return {
      title: document.title,
      // The intro is three runs: text, a bold phrase, text.
      lead: [...document.querySelector('main > section p').childNodes].map(text),
      // A stat's value is a number, then an optional suffix such as "%".
      stats: [...document.querySelectorAll('section[aria-label="In numbers"] > div')].map((cell) => ({
        value: text(cell.children[0].childNodes[0]),
        suffix: cell.children[0].childNodes[1] ? text(cell.children[0].childNodes[1]) : '',
        label: text(cell.children[1]),
      })),
      // The design's three cards; the featured card is checked on its own.
      cards: [...document.querySelectorAll('#work article:not([data-not-in-design])')].map((card) => {
        const body = card.children[1]
        return {
          meta: text(body.children[0]),
          title: text(body.querySelector('h3')),
          description: text(body.querySelector('p')),
          tags: text(body.children[3]),
          links: [...body.querySelectorAll('a')].map((a) => ({ label: text(a), href: a.getAttribute('href') })),
        }
      }),
      // The marquee writes its list out twice; one copy is enough.
      marquee: marquee.slice(0, marquee.length / 2),
      groups: [...document.querySelectorAll('#stack > div:nth-child(2) > div')].map((group) => ({
        title: text(group.children[0]),
        items: text(group.children[1]),
      })),
      roles: [...document.querySelectorAll('#experience > div')].map((row) => ({
        years: text(row.children[0]),
        company: text(row.querySelector('h3')),
        position: text(row.children[1].children[1]),
        summary: text(row.querySelector('p')),
      })),
    }
  })
  await context.close()
  return content
}

/**
 * Unpacks the export's board into its pages: board title -> the page's own
 * bundle, a complete HTML document that opens on its own.
 */
function unpackBoard(exportHtml) {
  const block = (type) => {
    const match = new RegExp(`<script type="__bundler/${type}">([\\s\\S]*?)</script>`).exec(exportHtml)
    if (!match) throw new Error(`the export has no __bundler/${type} block`)
    return JSON.parse(match[1])
  }
  const manifest = block('manifest')
  const board = block('template')
  const pages = new Map()
  for (const [, id, title] of board.matchAll(/<iframe src="about:blank#([0-9a-f-]{36})" title="([^"]*)"/g)) {
    const entry = manifest[id]
    if (!entry) throw new Error(`the export's board lists page "${title}", but its bundle is missing`)
    const bytes = Buffer.from(entry.data, 'base64')
    pages.set(title, (entry.compressed ? gunzipSync(bytes) : bytes).toString('utf8'))
  }
  return pages
}

/**
 * Returns the export's HTML with the CV-driven text re-filled from `content`.
 * Only text changes. Where the build has more items than the export (skill
 * groups, experience rows), each new one reuses the markup of one of the
 * export's own, so the styling is always the export's.
 */
function refillContent(exportHtml, content) {
  // The export keeps its page as a JSON string in a script tag, unpacked on load.
  const open = '<script type="__bundler/template">'
  const start = exportHtml.indexOf(open) + open.length
  const end = exportHtml.indexOf('</script>', start)
  let page = JSON.parse(exportHtml.slice(start, end))

  const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  // Rewrites the first match of `pattern`. A miss means the export changed shape, so fail loudly.
  const rewrite = (what, pattern, build) => {
    const match = pattern.exec(page)
    if (!match) throw new Error(`could not find ${what} in the export`)
    page = page.slice(0, match.index) + build(match) + page.slice(match.index + match[0].length)
  }

  rewrite('the page title', /(<title>)([^<]*)(<\/title>)/, (m) => m[1] + escape(content.title) + m[3])

  rewrite(
    'the hero intro',
    /(<p style="margin: 0; max-width: 620px[^>]*>)([^<]*)(<strong[^>]*>)([^<]*)(<\/strong>)([^<]*)(<\/p>)/,
    (m) => m[1] + escape(content.lead[0]) + m[3] + escape(content.lead[1]) + m[5] + escape(content.lead[2]) + m[7],
  )

  // The stats: each cell keeps its own markup. Its number becomes a {{value}}
  // that the export's script counts up, followed by the suffix.
  const cell = /(<div style="padding: 32px[^"]*"><div[^>]*>)([^<]*)(<\/div><div[^>]*>)([^<]*)(<\/div><\/div>)/
  rewrite('the stats', new RegExp(`(?:${cell.source}\\n?)+`), (m) => {
    const cells = [...m[0].matchAll(new RegExp(cell.source, 'g'))]
    if (cells.length !== content.stats.length) throw new Error(`the build has ${content.stats.length} stats, the export ${cells.length}`)
    const filled = cells.map((from, i) => from[1] + `{{n${i + 1}}}` + escape(content.stats[i].suffix) + from[3] + escape(content.stats[i].label) + from[5])
    return filled.join('\n') + (m[0].endsWith('\n') ? '\n' : '')
  })
  // ...and the line of the export's script that turns count-up progress `k` into those numbers.
  rewrite(
    'the stats script',
    /n1: Math\.round\(\d+ \* k\), n2: Math\.round\(\d+ \* k\), n3: Math\.round\(\d+ \* k\),/,
    () => content.stats.map((stat, i) => `n${i + 1}: Math.round(${Number(stat.value)} * k),`).join(' '),
  )

  // The marquee: each name followed by the export's star, the whole line written twice.
  rewrite('the marquee', /(<div class="track"[^>]*>\n)<span>[^<]*<\/span>(<span[^>]*>[^<]*<\/span>)[\s\S]*?(\n<\/div>)/, (m) => {
    const line = content.marquee.map((name) => `<span>${escape(name)}</span>${m[2]}`).join('')
    return m[1] + line + '\n' + line + m[3]
  })

  // The skill groups: every group takes the markup of the export's first.
  const group = /(<div class="rv"><h3[^>]*>)([^<]*)(<\/h3><p[^>]*>)([^<]*)(<\/p><\/div>)/
  rewrite('the skill groups', new RegExp(`(?:${group.source}\\n?)+`), (m) => {
    const first = group.exec(m[0])
    const filled = content.groups.map(({ title, items }) => first[1] + escape(title) + first[3] + escape(items) + first[5])
    return filled.join('\n') + (m[0].endsWith('\n') ? '\n' : '')
  })

  // The experience rows: the first keeps the export's first row (accent dates),
  // the last its last row (closing border, default wrapping), the rest a middle row.
  const row = /(<div class="row rv"[^>]*>\s*<div[^>]*>)([^<]*)(<\/div>\s*<div[^>]*><h3[^>]*>)([^<]*)(<\/h3><div[^>]*>)([^<]*)(<\/div><\/div>\s*<p[^>]*>)([^<]*)(<\/p>\s*<\/div>)/
  rewrite('the experience rows', new RegExp(`(?:${row.source}\\s*)+`), (m) => {
    const rows = [...m[0].matchAll(new RegExp(row.source, 'g'))]
    if (rows.length < 3) throw new Error(`expected at least 3 experience rows in the export, found ${rows.length}`)
    const fill = (from, role) => from[1] + escape(role.years) + from[3] + escape(role.company) + from[5] + escape(role.position) + from[7] + escape(role.summary) + from[9]
    const filled = content.roles.map((role, i) => fill(i === 0 ? rows[0] : i === content.roles.length - 1 ? rows.at(-1) : rows[1], role))
    const trailing = m[0].slice(rows.at(-1).index + rows.at(-1)[0].length)
    return filled.join('\n\n') + trailing
  })

  // The work cards: text and links. Each card keeps its own art and markup;
  // a card's links all take the markup of its first link.
  // The export holds its page twice: the live template, then a static fallback
  // copy after <sc-if>. Like the rewrites above, only the live copy changes.
  const liveEnd = page.indexOf('<sc-if')
  const cards = [...page.slice(0, liveEnd < 0 ? page.length : liveEnd).matchAll(/<article class="card rv"[\s\S]*?<\/article>/g)]
  if (cards.length !== content.cards.length) throw new Error(`the build has ${content.cards.length} work cards, the export ${cards.length}`)
  // Walk backwards so earlier offsets stay valid while later cards change length.
  for (let i = cards.length - 1; i >= 0; i--) {
    const card = content.cards[i]
    let html = cards[i][0]
    const swapIn = (what, pattern, build) => {
      const match = pattern.exec(html)
      if (!match) throw new Error(`could not find the ${what} of work card ${i + 1} in the export`)
      html = html.slice(0, match.index) + build(match) + html.slice(match.index + match[0].length)
    }
    // Meta line and tags share one style: the first is the meta line, the second the tags.
    const small = /(<div style="font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 13px; color: #A8A49B">)([^<]*)(<\/div>)/
    swapIn('meta line', small, (m) => m[1] + escape(card.meta) + m[3])
    swapIn('title', /(<h3[^>]*>)([^<]*)(<\/h3>)/, (m) => m[1] + escape(card.title) + m[3])
    swapIn('description', /(<p[^>]*>)([^<]*)(<\/p>)/, (m) => m[1] + escape(card.description) + m[3])
    // The tags are the second small line: skip past the first before matching.
    const afterMeta = html.indexOf('</p>')
    const tags = small.exec(html.slice(afterMeta))
    if (!tags) throw new Error(`could not find the tags of work card ${i + 1} in the export`)
    const tagsAt = afterMeta + tags.index
    html = html.slice(0, tagsAt) + tags[1] + escape(card.tags) + tags[3] + html.slice(tagsAt + tags[0].length)
    if (card.links.length > 0) {
      swapIn('links', /(<div style="display: flex; flex-wrap: wrap; gap: 4px 22px[^>]*>\n)(<a href="[^"]*"([^>]*)>[^<]*<\/a>)[\s\S]*?(\n<\/div>)/, (m) => {
        const links = card.links.map(({ label, href }) => `<a href="${escape(href)}"${m[3]}>${escape(label)}</a>`)
        return m[1] + links.join('\n') + m[4]
      })
    } else if (/gap: 4px 22px/.test(html)) {
      throw new Error(`work card ${i + 1} has no links in the build but does in the export`)
    }
    page = page.slice(0, cards[i].index) + html + page.slice(cards[i].index + cards[i][0].length)
  }

  // "</" must stay escaped inside the script tag, as the export has it.
  const json = JSON.stringify(page).replaceAll('</', '<\\u002F')
  return exportHtml.slice(0, start) + '\n' + json + '\n  ' + exportHtml.slice(end)
}

/** Thrown to skip the rest of the checks when COMPARE_ONLY leaves them out. */
class Skip extends Error {}

await mkdir(outDir, { recursive: true })
const server = await preview({ root, logLevel: 'silent', preview: { port: 4173, strictPort: false, open: false } })
const buildUrl = server.resolvedUrls.local[0]
const browser = await chromium.launch()
let failed = false
const report = (ok, line) => {
  failed ||= !ok
  console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${line}`)
}

try {
  const board = unpackBoard(await readFile(exportPath, 'utf8'))
  for (const pageSpec of PAGES) {
    if (!board.has(pageSpec.board)) throw new Error(`the export has no "${pageSpec.board}" page`)
  }
  const unexpected = [...board.keys()].filter((title) => !PAGES.some((pageSpec) => pageSpec.board === title))
  if (unexpected.length > 0) throw new Error(`the export has pages this script does not compare: ${unexpected.join(', ')}`)

  const homeUrl = new URL('/', buildUrl).href
  const content = await readContent(browser, homeUrl)
  for (const pageSpec of PAGES) {
    const html = board.get(pageSpec.board)
    await writeFile(path.join(outDir, `reference-${pageSpec.slug}.html`), pageSpec.slug === 'home' ? refillContent(html, content) : html)
  }
  console.log(`export:    ${exportPath} (${board.size} pages: ${[...board.keys()].join(', ')})`)
  console.log(`reference: each page as exported; Home re-filled with the build's title, hero intro, ${content.stats.length} stats, ${content.cards.length} work cards, ${content.marquee.length} marquee names, ${content.groups.length} skill groups and ${content.roles.length} experience rows`)
  console.log(`build:     ${buildUrl}`)
  console.log(`scale:     ${SCALE}x`)

  const comparePage = async (pageSpec, width, mode, state) => {
    const { name, pixels, styles, problems } = await comparePages(browser, buildUrl, pageSpec, width, mode, state)
    const pixelsOk = pixelsPass(pixels)
    const stylesOk = styles.findings.length === 0
    failed ||= !pixelsOk || !stylesOk || problems.length > 0
    const allowance = pixels.differing > 0 && pixelsOk ? ' (within the antialiasing allowance)' : ''
    console.log(`[${name}] pixels: ${pixels.differing} of ${pixels.total} differ (max channel delta ${pixels.maxDelta}), size ${pixels.sizes} ${pixelsOk ? 'OK' : 'FAIL'}${allowance}`)
    console.log(`[${name}] styles: ${styles.findings.length} differences across ${styles.elements} elements x ${styles.properties} properties, plus ${styles.intended.length} intended ${stylesOk ? 'OK' : 'FAIL'}`)
    for (const finding of styles.findings.slice(0, 40)) console.log(`    ${finding}`)
    if (styles.findings.length > 40) console.log(`    ... and ${styles.findings.length - 40} more`)
    for (const problem of problems) console.log(`    ${problem}`)
  }

  for (const pageSpec of PAGES.filter((spec) => !ONLY || ONLY.includes(spec.slug))) {
    console.log(`\n=== ${pageSpec.board} (${pageSpec.path})`)
    for (const width of WIDTHS) {
      for (const mode of MODES) await comparePage(pageSpec, width, mode)
      // Interactive states, with motion on (reduced motion opens the riddle at once, as compared above).
      for (const state of (pageSpec.states ?? []).filter((spec) => !ONLY_STATES || ONLY_STATES.includes(spec.name))) {
        await comparePage(pageSpec, width, 'motion', state)
      }
    }

    for (const width of WIDTHS) {
      console.log(`\n[${pageSpec.slug}-${width}] hover states`)
      for (const result of await compareHovers(browser, buildUrl, pageSpec, width)) report(result.ok, `${result.name}: ${result.detail}`)
    }

    if (pageSpec.touchRow) {
      console.log(`\n[${pageSpec.slug}-390-touch] a row on a touch phone, in the build`)
      const touch = await checkTouchRow(browser, buildUrl, pageSpec)
      report(touch.ok, `${pageSpec.touchRow}: ${touch.detail}`)
    }

    if (pageSpec.reveals.length > 0) {
      for (const width of WIDTHS) {
        for (const mode of MODES) {
          console.log(`\n[${pageSpec.slug}-${width}-${mode}] scroll reveals in the build`)
          for (const result of await checkReveals(browser, buildUrl, pageSpec, width, mode)) report(result.ok, `${result.selector}: ${result.detail}`)
        }
      }
    }
  }

  if (ONLY && !ONLY.includes('home')) throw new Skip()
  console.log('\n=== Home, build-only checks')
  for (const width of WIDTHS) {
    console.log(`\n[${width}] featured project card, in the build`)
    const featured = await checkFeatured(browser, homeUrl, width)
    report(featured.ok, featured.detail)
  }

  console.log('\n[1440] Download CV button, in the build')
  const cv = await checkCvDownload(browser, homeUrl)
  report(cv.ok, cv.detail)
} catch (error) {
  if (!(error instanceof Skip)) throw error
} finally {
  await browser.close()
  await server.close()
}

console.log(failed ? '\nFAIL: the build does not match the design.' : '\nPASS: the build matches the design, with the intended differences in place.')
process.exit(failed ? 1 : 0)
