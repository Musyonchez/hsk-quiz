# Audit round 6, companion: Quiz runner & results vs. docs/60

Part of [61-audit-2026-09-13.md](61-audit-2026-09-13.md) — start there for the round's overview,
merged app-wide findings, and docs/58 status. This doc holds the findings from this scope that
weren't merged upward.

**Scope:** the four quiz-page routes, `src/components/quiz/**`, `src/quiz/**`, `RevealMoreButton`/
`SaveWordButton`/`SpeakerButton`/`ToolbarButton`, and the results screen (`QuizResultsScreen.tsx`).

This scope's `<title>` finding and its `SaveWordButton`/`SpeakerButton` hit-target finding are
merged into docs/61's Merged findings 1 and 3 — not repeated here. Also not repeated: docs/58's
58-1 (verified still fixed, checked for recurrence — none found) and 58-6 (verified still open,
not re-detailed).

No High-severity findings — matches docs/58's own note that the quiz-runner state machines have
stayed regression-free for several rounds. What follows is a real Medium-severity interaction/
accessibility/performance backlog specific to this checklist's lens, not broken functionality.

## Interactions

**Medium — ✅ Fixed. No confirmation before "Give up."** Every runner's `Give up` button
([QuizRunner.tsx:280-288](../src/components/quiz/QuizRunner.tsx),
`ChoiceQuizRunner.tsx:279-287`, `CharacterQuizRunner.tsx:310-318`, `MatchQuizRunner.tsx:257-265`)
fires `setFinishedState("gaveup")` directly on click — no confirm, no undo window. A single mistap
forfeits the in-progress score with no recovery beyond starting over. (No part of this app uses
native `confirm()` dialogs, so any fix should stay consistent with that.) **Fix:** a lightweight
inline confirm state ("Really give up? [Yes] [No]") swapped in for the button on first click.
**Fixed** in `3b31324` — new shared `GiveUpControl` component swapped in for the button on first
click, used by all four runners.

**Medium — ✅ Fixed. Word rows are keyboard-focusable but have no interactive role or accessible name.**
[QuizRunner.tsx:377-391](../src/components/quiz/QuizRunner.tsx), `ChoiceQuizRunner.tsx:358-371` —
every `<tr>` gets `onClick`/`tabIndex={0}`/`onKeyDown` once started, mechanically keyboard-operable,
but carries no `role="button"` or `aria-label`. A screen-reader user tabbing through hears a plain
table row with no indication it's actionable. **Fix:** add `role="button"` and
`aria-label={\`Go to ${word.chinese}\`}` to the `<tr>`.
**Fixed** in `3b31324`.

**Medium — ✅ Fixed. Sticky toolbar can cover a keyboard-focused row.** The existing custom scroll logic
(`QuizRunner.tsx:151-165`, `ChoiceQuizRunner.tsx:157-172`) correctly avoids `scrollIntoView` for the
*current* row so it doesn't tuck behind the sticky bar — but every row is `tabIndex={0}` (finding
above), so Tab-browsing triggers the browser's own default scroll-into-view, which knows nothing
about the sticky bar's height. A Tab-focused row can land directly under it, violating docs/60's
"sticky headers/footers/overlays never cover the focused element." **Fix:** either add
`scroll-margin-top` (sized to header + toolbar height) to each row, or extend the existing scroll
effect to also run on a row's native `focus` event.
**Fixed** in `3b31324` — extended the existing scroll effect to also run on a row's native `onFocus`
event (with the `prefers-reduced-motion` check from the Animations finding below applying to it too).

**Medium — ✅ Fixed. `touch-action: manipulation` is absent from every tappable control in this scope.**
Confirmed via grep — zero occurrences anywhere in `src/components/quiz/**`, `src/quiz/**`, or the
shared controls. Affects word rows, meaning/tile option buttons, and toolbar buttons on a timed
quiz where rapid tapping is normal. **Fix:** add `touch-action: manipulation` (Tailwind's
`touch-manipulation` utility, or one rule in `globals.css`) to interactive elements.
**Fixed** in `3b31324` — via `ToolbarButton`/`pill-classes` plus per-runner tile/option buttons.

**Medium — ✅ Fixed. Countdown timer is purely visual, never announced to assistive tech.**
`QuizRunner.tsx:248-252`, `ChoiceQuizRunner.tsx:247-251`, `CharacterQuizRunner.tsx:278-282`,
`MatchQuizRunner.tsx:241-245` render the countdown in a plain `<span>` with no `aria-live`. A
screen-reader user has no way to know time is running out until the run auto-finishes. Contrast
with `CharacterQuizRunner.tsx:271-277`'s "Missed: N" counter, which does use
`aria-live="polite" aria-atomic="true"` — the pattern already exists in this codebase, just not
applied to the timer (a per-tick announcement would itself be too noisy). **Fix:** a throttled
announcement (e.g. only at 60s/30s/10s remaining) via one shared `aria-live="polite"` region.
**Fixed** in `3b31324` — a throttled (60/30/10s) announcement added to the shared
`use-quiz-countdown` hook, consumed by all four runners.

**Medium — ✅ Fixed. Focus is dropped to `<body>` when a chosen answer's DOM node is removed.**
In `ChoiceQuizRunner.tsx` (`pick()`, options at 429-446), `CharacterQuizRunner.tsx` (`pickEnglish()`,
options at 440-459), and `MatchQuizRunner.tsx` (`resolvePair()`, tiles at 368-399), clicking an
option/tile advances/removes it from the DOM as part of the re-render, and none of the three
refocuses anything afterward — standard DOM behavior moves focus to `<body>` with no fallback. A
keyboard-only or screen-reader user loses their place after every answer. **Does not affect** the
pinyin-input format in `QuizRunner`/`CharacterQuizRunner`, which keep one persistent `<input>` and
already explicitly refocus it. **Fix:** after advancing, move focus to something stable — e.g. the
new prompt heading or the first option of the next question.
**Fixed** in `3b31324` — each of the three now refocuses a stable, persistent prompt heading after
advancing.

**Interactions — checked clean:** event-propagation on icons-inside-clickable-rows (docs/58's 58-1
class) — verified `SaveWordButton.tsx:41`'s `e.stopPropagation()` live, and traced every other
icon-inside-clickable-container site in scope for a recurrence; none found. Optimistic-update
handling on attempt submission is correct — a failed `POST /api/attempts` surfaces an explicit,
positively-worded retry message via `QuizResultsScreen.tsx:96-100`, nothing shown optimistically
that would need a rollback. No loading-state flicker risk (score/percent compute client-side
instantly). Hydration-safe inputs, no paste-blocking, zoom never disabled. Mode selection is fully
deep-linked via `?mode=`. Links vs. buttons correctly differentiated throughout.

## Animations

**Medium — ✅ Fixed. `prefers-reduced-motion` is never checked before the JS-driven scroll-to-current-row
animation.** `QuizRunner.tsx:164`, `ChoiceQuizRunner.tsx:171` both call `window.scrollBy({...,
behavior: "smooth" })` unconditionally on every `currentIndex` change. **Fix:** branch on
`window.matchMedia("(prefers-reduced-motion: reduce)").matches` and use `behavior: "auto"` in that
case.
**Fixed** in `3b31324`, exactly as recommended.

**Low — ✅ Fixed. `CharacterQuizRunner`'s progress bar animates `width`, a reflow-triggering property.**
`CharacterQuizRunner.tsx:387-390` and the english-format equivalent use `transition-[width]` with an
inline `width` style. Impact is small (a 1px-tall bar, animated once per answer) but it's a direct
instance of docs/60's named anti-pattern. **Fix:** track progress as a `scaleX()` transform on a
full-width bar instead.
**Fixed** in `3b31324` — now animates `transform: scaleX()` instead of `width`.

Checked clean otherwise: no `transition: all`/`transition-all` anywhere in scope; every other
transition names its properties explicitly; native smooth-scroll is interruptible by default; no
autoplaying motion over 5s anywhere in scope.

## Layout

Checked, no new findings — `ChoiceQuizRunner.tsx:408-419`'s own comment shows the two-sticky-bars
overlap risk was already identified and mitigated (`max-h-[45dvh]` safety net), and the responsive
scroll-wrapper pattern is applied consistently across all four table-based runners.

## Content

**Medium — ✅ Fixed. No `<title>` reflects context.** Merged into docs/61's Merged finding 1. (Rated Low in
this scope specifically because it's confirmed app-wide rather than a quiz-specific regression —
see docs/61 for the full picture.) **Fixed** in `3b31324` — per-route `<title>`s for all five quiz
routes, sharing one `summarizeSelections` helper with the on-page summary in the cross-level custom
quiz page.

Checked clean: curly apostrophes used correctly; no literal `...` anywhere in scope; every
icon-only button has a descriptive `aria-label`; answered/correct status is backed by actual text
changes (the pinyin cell shows the answer or "—"), not color alone.

## Forms

Nothing new beyond docs/58's still-open 58-6 (not re-reported). Checked clean otherwise: typing is
never blocked in pinyin inputs; paste is never blocked; accessible names exist via `aria-label` even
without a visible `<label>`; mobile input font-size inherits the page default (≥16px), no iOS
auto-zoom risk.

## Performance

**Medium — ✅ Fixed. The full word table is unvirtualized once a quiz starts, and in `QuizRunner` it
re-renders on every pinyin keystroke.** Per `QuizRunner.tsx:369-372`'s own comment, progressive-
reveal trimming is dropped entirely once started, in both `QuizRunner.tsx` and
`ChoiceQuizRunner.tsx`. A combined-level quiz table can reach **661 rows** (HSK3 combined, per
`src/app/hsk/[level]/combined/quiz/page.tsx:40-41`'s own comment). Compounding this specifically in
`QuizRunner.tsx`: the pinyin `<input>`'s controlled `value`/`onChange` lives in the *same* component
as the 373-429 table map, so every keystroke re-renders and re-diffs the entire 661-row tree,
including every `SaveWordButton` context read when Saved Words is enabled. `ChoiceQuizRunner`
doesn't have the keystroke-compounding issue (click-based, not typed) but still carries the base
unvirtualized cost. **Fix:** apply `content-visibility: auto` to off-screen rows once started
(cheapest, no logic change), or lift the `input` state so keystrokes don't re-render the table
(uncontrolled input read via ref, or memoize rows keyed on `word.id`).
**Fixed** in `3b31324` — took the cheaper `content-visibility: auto` route on off-screen rows once
started, in both `QuizRunner.tsx` and `ChoiceQuizRunner.tsx`.

Checked clean: pinyin-normalization work per keystroke is trivially cheap; no image-caused CLS risk
(no images in scope).

## Design

No new, scope-specific findings — shadow/border/radius patterns match the rest of the app's
already-audited (docs/56/58) design tokens; re-litigating that system here would restate an
existing decision rather than surface something new.

## Vercel-specific (Copywriting)

Not flagged as a finding: button/heading casing is sentence case ("Start quiz", "Give up"), not
Title Case — verified this is a uniform, deliberate app-wide voice, not something newly introduced
in the quiz runner, so per docs/51's guidance this is stated rather than logged as an issue.

Checked clean: the one error message in scope ("Your score couldn't be saved — check your
connection and try Replay") already follows "error messages guide the exit" — states the problem
positively and gives a concrete next action.

## Low-severity roundup (not detailed inline, to avoid padding)

- ✅ Fixed. `CustomQuizPicker.tsx:318`'s custom checkbox visual box is 18px, under the 24px desktop minimum
  on its own — mitigated somewhat by the enclosing `<label>`'s click-anywhere semantics. **Fixed**
  in `3b31324` — bumped to the 24px desktop minimum.
- Not fixed, deliberately deferred. `autoFocus` on the pinyin inputs fires identically on mobile and desktop with no device check
  (docs/60 says rarely autofocus on mobile) — plausible risk, not independently confirmed on-device.
  **Still open** — confirmed `autoFocus` remains unconditional after the `3b31324` fix pass; this
  finding's own text already flags it as needing real-device testing before changing, so it was
  knowingly left as-is rather than missed.
- Not fixed, deliberately deferred (open question, not a bug). `CharacterQuizRunner.tsx:271-277`'s
  "Missed: N" counter uses `aria-live="polite"`, but the SCORE/
  ANSWERED/MATCHED counters in the other three runners don't — a minor mode-parity gap, not
  necessarily wrong on its own (continuous score announcements could be noisy), worth a deliberate
  decision either way. **Still open** — confirmed the parity gap is unchanged after `3b31324` (that
  commit added a separate, throttled `aria-live` region for the countdown timer to all four runners,
  a different finding above, but left the visible SCORE/ANSWERED/MATCHED spans themselves without
  `aria-live` in the three non-Character runners). This finding's own text already frames the gap as
  a deliberate open question rather than a bug, so it wasn't resolved either way on purpose.

## Summary

Zero High. **8 Medium** in this doc (give-up confirmation, row role/name, sticky-toolbar focus
cover, touch-action, timer announcement, focus-drop on answer, reduced-motion scroll, table
virtualization/re-render cost) plus **2 more merged into docs/61**. **~4 Low** items above plus the
progress-bar animation. Layout and Design checked clean with no new findings.
