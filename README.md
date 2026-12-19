<div align="center">

# barak.inbal

**Personal profile site of Bari Barak Inbal, full-stack engineer.**
12+ years building web applications with React, TypeScript, Node.js and Python.

![React](https://img.shields.io/badge/React_19-0C0C0D?style=flat-square&logo=react&logoColor=FF5B2E)
![TypeScript](https://img.shields.io/badge/TypeScript_7-0C0C0D?style=flat-square&logo=typescript&logoColor=FF5B2E)
![Vite](https://img.shields.io/badge/Vite_8-0C0C0D?style=flat-square&logo=vite&logoColor=FF5B2E)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-0C0C0D?style=flat-square&logo=cloudflare&logoColor=FF5B2E)
![Lighthouse](https://img.shields.io/badge/Lighthouse-100-0C0C0D?style=flat-square&logo=lighthouse&logoColor=FF5B2E)

<img src="docs/preview.png" alt="The site's hero: the name in large type over an orange dot field" width="860">

</div>

---

## 📌 What's on it

One dark, fast page, with content that follows my CV:

- **Featured project:** [The Holy Grill](https://holly-grill.vercel.app/demo), a BBQ night planner built as an installable, offline-ready PWA.
- **Selected work:** ngx-spinners, Open Government Data, and a reworked report flow.
- **Stack and experience:** skills by area, and roles from 2014 to 2026.
- **CV:** one click on "Download CV".

## ✳ Highlights

- **Interactive dot field.** A canvas grid in the hero that bends and glows around your pointer, then drifts on its own when you stop.
- **Motion with manners.** Name reveal, count-up stats, scroll reveals and a skills marquee, all switched off for `prefers-reduced-motion`.
- **Zero UI dependencies.** Plain CSS Modules and CSS variables. No Tailwind, no component kit, no animation library.
- **Self-hosted fonts.** Space Grotesk, Inter and JetBrains Mono, preloaded, with no requests to Google.
- **Pixel-perfect by test.** A Playwright script diffs the build's layout and styling against the original design export, pixel by pixel.

## ⚡ Quick start

Requires **Node 22.19+**.

```bash
npm install
npm run dev        # http://localhost:5173
```

## 🧰 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build to `dist/` (Home only) |
| `npm run build:drafts` | The same, with the draft pages included |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |
| `npm run compare` | Build with the drafts, then diff it against the design (see below) |
| `npm run deploy` | Build and deploy to Cloudflare Workers |

## 🗂 Structure

```
src/
├── components/     Header · Hero · Stats · Work · Stack · Experience · Contact · SiteShell
├── pages/          About · Blog · BeyondCode · MindGames (one entry each; all but About are drafts)
├── hooks/          useDotField (hero canvas) · useCountUp (stats)
├── styles/         tokens · fonts · global · shared ui
└── assets/         self-hosted fonts · The Holy Grill screenshots
public/             the CV, favicon, font licence, cache headers
design/             the original design export, the source of truth for layout and styling
tests/visual/       the design-vs-build comparison
```

About, Blog, Beyond code and Mind games are served at `/about/`, `/blog/`, `/beyond-code/` and `/mind-games/`. About is live. Blog, Beyond code and Mind games still carry placeholder copy from the design, so they are drafts (`draft: true` in [`src/lib/routes.ts`](src/lib/routes.ts)): the dev server and `npm run build:drafts` include them, while `npm run build` and `npm run deploy` leave them out, along with every link to them. While Beyond code and Mind games are left out, About's Holy Grill card leads to Home's Work section instead, and its riddles link is hidden.

Colours, fonts and the accent live as CSS variables in [`src/styles/tokens.css`](src/styles/tokens.css). Change `--acc` to re-theme the whole site.

## 🔍 Visual testing

`npm run compare` opens each page of the design export (Home, About and the three draft pages) and the build side by side in headless Chromium, freezes both at the same moment, and checks:

- **Pixels:** full-page screenshots at 1440px and 390px, with and without reduced motion
- **Styles:** every computed style and box of every element
- **Interactions:** hover states, scroll reveals, touch behaviour, and every Mind games state (countdown, riddle, hints, guess, answer, age filters)

The wording on the site follows my CV rather than the export, so the script first fills the export with the site's current text. That way it compares layout and styling, not copy. The featured project card, which the design doesn't have, is set aside and checked on its own.

It exits non-zero on any difference, except up to 32 pixels that are off by a single step of antialiasing (Chrome renders some SVG edges a step differently from paint to paint). Set `COMPARE_STRICT=1` to allow none. Screenshots and side-by-side images land in `tests/visual/output/`. Add `COMPARE_SCALE=2` to check at retina resolution, or `COMPARE_ONLY=blog,about` to compare only some pages.

## ☁️ Deploy

The site ships as static assets on Cloudflare Workers, configured in [`wrangler.jsonc`](wrangler.jsonc).

```bash
npx wrangler login   # once
npm run deploy
```

## 📄 Fonts

Space Grotesk, Inter and JetBrains Mono are licensed under the SIL Open Font License 1.1. See [`public/licenses/fonts-OFL.txt`](public/licenses/fonts-OFL.txt).

---

<div align="center">

[GitHub](https://github.com/BrkCoder) · [LinkedIn](https://www.linkedin.com/in/bari-inbal-09205556/) · [baribarakinbal@gmail.com](mailto:baribarakinbal@gmail.com)

</div>
