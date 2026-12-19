## Design sync workflow

The files in design/*.html are exports of the design canvas and are the single
source of truth for how the site looks and moves. The git tag `design-synced`
marks the last design export that the code already matches.

Whenever I say "sync design" (or design/ has changes not covered by the tag):

1. Find the gap. Run `git diff design-synced -- design/` and list every change
   by page: added, removed or changed elements, copy, values, animations,
   states. New files are new pages; deleted files are removed pages.
   Show me this list before editing anything.

2. Close only the gap. Change the React code for exactly those differences.
   Do not touch, refactor or "improve" anything the diff does not cover.

3. Copy, never approximate. Take every value from the export as written:
   colors, font families and weights, font sizes including clamp()
   expressions, letter-spacing, line-heights, paddings, gaps, radii, borders,
   keyframes, durations, easings, hover states, prefers-reduced-motion rules.
   No rounding, no snapping to a spacing scale. Keep copy and links verbatim.

4. Verify by pixels. For every page the diff touched, use Playwright to
   screenshot the exported HTML and my build at 1440px and 390px wide, with
   animations finished and fonts loaded. Run a pixel diff. Fix and repeat
   until the diff is clean or only sub-pixel text antialiasing remains.
   For interactive pages, also compare each state (hover, opened, revealed,
   countdown, error variants).

5. Regression check. Screenshot the pages the diff did not touch and confirm
   they are unchanged from before your edits.

6. Report and mark. Give me the change list, the before/after/diff images for
   each touched page, and anything you could not match and why. Only when I
   confirm, run `git tag -f design-synced` on the commit with the new export.

If a design change is ambiguous or conflicts with existing behavior, stop and
ask instead of guessing.
