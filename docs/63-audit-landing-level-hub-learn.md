# Audit round 6, companion: Landing, level hub & Learn pages vs. docs/60

Part of [61-audit-2026-09-13.md](61-audit-2026-09-13.md) — start there for the round's overview,
merged app-wide findings, and docs/58 status. This doc holds the findings from this scope that
weren't merged upward.

**Scope:** `/` (logged-out landing + logged-in home), `/hsk/[level]` (level hub),
`/hsk/[level]/chapter/[chapter]` + `/hsk/[level]/combined` (Learn pages), `src/components/vocab/**`,
landing/level-hub-specific pieces of `src/components/layout/**`.

**Method note:** this agent ran the actual app (`npm run dev`) through Playwright and screenshotted
`/`, `/hsk/1`, `/hsk/1/chapter/1`, `/hsk/1/combined` at 390px/1440px/2560px, plus tab-order and
computed-style checks, rather than relying on source alone — flagged inline below where that
verification happened. A throwaway test account was registered against the local dev DB to do this;
no source files were touched (see docs/61's housekeeping note).

Two of this scope's findings (no page-specific `<title>`, `SaveWordButton`/`SpeakerButton` hit
targets) are merged into docs/61's Merged findings 1 and 3 — not repeated here.

## Interactions

Checked clean beyond the merged hit-target finding: all navigation uses real `<Link>`s, level/
chapter/mode selection is fully deep-linked via real routes + `?mode=` params, no dead zones, no
destructive actions to confirm, no drag/gesture interactions, no double-tap-zoom risk, tap-highlight/
paste/zoom not overridden anywhere in scope.

## Animations

Low, deferred — no `prefers-reduced-motion` handling anywhere in the app (confirmed via grep), but
the only motion in this scope is `transition-colors` hover states (~150ms) — no transform, autoplay,
or vestibular-risk motion exists to gate today. Worth a global rule if real motion is ever added.
No `transition: all` anywhere in scope.

## Layout

**Medium — ✅ Fixed. The landing page's vocabulary preview table overflows its own container on every
viewport, including desktop and ultra-wide, cutting off the English column.**
[page.tsx:177-178](../src/app/page.tsx) wraps the preview table in `max-w-md` (448px);
`VocabTableGroup`'s default `constrainWidth = true` applies `min-w-lg` (512px) to the table, which
can never fit. **Verified live** at 390px, 1440px, and 2560px: "thank you" renders as "thank yo…"
and "teacher" is fully cut off, even with 2000px+ of empty page on either side at 2560px. This is
the one piece of concrete content a first-time, logged-out visitor sees to evaluate the product.
**Fix:** pass `constrainWidth={false}` for this call site, or widen the wrapper to `max-w-lg`.
**Fixed** in `8dcfb32` — widened the wrapper to `max-w-lg`.

Checked clean otherwise: responsive coverage verified live at mobile/laptop/ultra-wide for all four
pages — content stays in a centered fixed-width column at 2560px (matching docs/08's ~1100px spec)
rather than stretching, and reflows correctly to single-column at 390px. The combined page's uneven
per-category column heights (e.g. a 57-row table next to a 9-row one) is an already-documented,
deliberate tradeoff (`VocabTable.tsx:35-40` cites docs/24 directly) — not a new finding.

## Content

**Medium — ✅ Fixed. No `<title>` reflects context.** Merged into docs/61's Merged finding 1 — see
docs/61 for the fix commits.

**Medium — ✅ Fixed. No `a:visited` color override, so previously-visited card/link headings render in the
browser's default visited-link color instead of `--foreground`, breaking the ink/paper/seal
palette.** No `a:visited` rule exists anywhere in `globals.css` (Tailwind's Preflight `a { color:
inherit }` doesn't cover the `:visited` cascade bucket — a well-known CSS gotcha). **Verified
live:** on the logged-in home, the "HSK 1"/"HSK 2" level-card headings rendered in a blue/lilac tint
while "HSK 3" (unvisited in that browser) rendered correctly in `--foreground`, across three
screenshots with byte-identical markup — the only variable was visit history. Same pattern applies
to `hsk/[level]/page.tsx:41-55`'s chapter cards and `QuizLinkCard.tsx:16-31`. Also a direct
violation of docs/60's "Hue consistency" and docs/10's "no color without a reason" rule — not
restated as a separate Design finding. **Fix:** `a:visited { color: inherit; }` in `globals.css`.
**Fixed** in `23de7d5` — `a:visited { color: inherit; }` added to `globals.css`.

**Low — ✅ Fixed. "Last played" score isn't in `tabular-nums`, unlike every other score/percentage in
scope.** [page.tsx:224-229](../src/app/page.tsx), contrast `LeaderboardTable.tsx:44,51`. **Fix:**
add `tabular-nums`.
**Fixed** in `8dcfb32`.

**Low — ✅ Fixed. Mixed straight and curly apostrophes/quotes on the same landing page.**
[page.tsx:34](../src/app/page.tsx) and `:66` use straight `'`/`"`, while `:147` and `:174` on the
same page use `&rsquo;`. **Fix:** make them consistent (curly).
**Fixed** in `8dcfb32` — made consistent (curly).

**Low — ✅ Fixed. Heading-hierarchy inconsistency between sibling cards in the same grid.** Each chapter card
title is a real `<h2>` (`hsk/[level]/page.tsx:50`), but the featured "Combined" card right next to
it (`QuizLinkCard.tsx:25-30`) renders its title as a plain `<span>` — same pattern on the chapter
Learn page's dialog teaser. A screen-reader user navigating by heading skips the featured card
entirely. **Fix:** make `QuizLinkCard`'s title an `<h2>` (or accept a `headingLevel` prop).
**Fixed** in `8dcfb32` — `QuizLinkCard`'s title is now a real `<h2>`.

**Low, likely — ✅ Fixed. `QuizLinkCard`'s icon has no `aria-hidden`, inconsistent with the landing page's own
pattern.** [QuizLinkCard.tsx:22](../src/components/quiz/QuizLinkCard.tsx) — `lucide-react`'s
default attributes never set `aria-hidden`, unlike the landing page's own `FEATURES` icons which do
(`page.tsx:165`). **Fix:** add `aria-hidden` to the icon.
**Fixed** in `8dcfb32`.

**Low — ✅ Fixed. No locale-aware number formatting for any count in scope.** `page.tsx:105-106,155-157,198-204`
and `hsk/[level]/page.tsx:52` all interpolate raw numbers with no `toLocaleString()`. Harmless today
(largest value is 1173) but will matter once a bigger aggregate ships. **Fix:** wrap in
`.toLocaleString()` where a value could plausibly cross 1,000+.
**Fixed** in `8dcfb32` — wrapped in `.toLocaleString()`.

Checked clean: no literal `...` ellipses anywhere in scope; the leaderboard's "(you)" label is a
genuine redundant-status-cue done right (border + background + text); resilience to long content
verified live with a real long chapter title wrapping cleanly. This scope has no best-score/
completion indicator to check for a color-only status cue — confirmed absent, not a finding.

## Forms

N/A — no forms exist on any page in this scope. Nothing to check.

## Performance

Checked clean — no images anywhere in scope (grep-confirmed zero `next/image`/`<img>` matches), so
no image-caused CLS risk. The landing "logo" is a styled `<span>`, not an image.

**Low, unconfirmed — not fixed, deliberately deferred. No virtualization on the combined Learn page's
category tables.** E.g. HSK 1
combined already renders a 57-row "Verb" table in full. Not confirmed as an actual jank problem at
today's data scale (simple text rows, no per-row computation) — flagged Low/deferred.
**Still not done, deliberately** — the fixing agent judged a `content-visibility: auto` change not
reliably trivial/low-risk for `<tr>` elements specifically, per this finding's own
"unconfirmed real-world impact" framing above. Left open rather than risking a speculative change to
table rows.

## Design

Covered under Content's `a:visited` finding above — not restated separately, per docs/51's
merge-duplicates guidance. Checked clean otherwise: no shadows/radii/gradients in scope to check
(the dark-flat design intentionally uses neither); `theme-color`/`color-scheme` set correctly at the
root; interactive elements correctly darken (not lighten) on hover, per docs/10's own rule.

### Taste Skill — landing page (`/`, logged-out) aesthetic assessment

**Note: these are observations only, not action items** — nothing in this subsection was ever framed
as something to fix, so it's neither "✅ Fixed" nor "open"; it was out of scope for the docs/62-65
fix pass by design.

Applied per the task's instructions — this route is exactly Taste Skill's intended scope (landing
page), unlike the rest of this app.

- **Genuine differentiator:** the ink/paper/seal palette (docs/10) is a real, deliberate choice —
  it doesn't read as templated dark-mode-SaaS (no default slate+indigo gradient), and the tilted
  "词" glyph mark (`-rotate-6` on the hero icon) is a small, specific, hand-considered detail rather
  than a stock icon. Worth stating as a strength, not glossed over.
- **The composition, independent of color, is a very conventional template shape.** Centered hero
  → inline stat row → symmetric 3×3 icon-over-heading-over-paragraph feature grid → a single
  secondary preview section is close to the default shape Taste Skill's anti-slop framing warns
  about. Swap the palette for any other dark theme and this is hard to distinguish from a large
  fraction of generic dev-tool/SaaS landing pages. Every one of the 9 feature cards has identical
  visual weight, so nothing signals which 2-3 things actually matter most.
- **Concrete, low-risk suggestions** (aesthetic observations, not required fixes): give 1-2 of the
  9 features a visually distinct/larger treatment instead of a uniform grid; replace the static
  3-row preview table with something that demonstrates the app's actual headline mechanic (typing
  pinyin) rather than a plain read-only table; consider breaking the hero's exact-center symmetry.

Logged-in home and the level-hub/Learn pages intentionally got a lighter pass, per the task's
instruction that Taste Skill doesn't apply to product UI — they read as plain, functional, and
consistent with docs/08's established component inventory, which is the right call for that kind of
surface. No aesthetic findings recorded there.

## Vercel-specific (copywriting)

Checked clean: sentence case is appropriate for this marketing/product context; numerals used for
counts ("3 HSK levels"); no ambiguous button labels; no currency; no error copy exists in this
scope to check.

## Summary

Zero High. **2 Medium** in this doc (preview-table overflow, `a:visited` color bug) plus **2 more
merged into docs/61**. **6 Low** plus the Taste Skill aesthetic notes above. Forms is N/A (no forms
in scope); Performance's image/CLS bullet, most of Interactions, most of Design, and Vercel
copywriting all checked clean.
