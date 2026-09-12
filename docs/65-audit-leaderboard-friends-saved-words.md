# Audit round 6, companion: Leaderboard, Friends & Saved Words vs. docs/60

Part of [61-audit-2026-09-13.md](61-audit-2026-09-13.md) — start there for the round's overview,
merged app-wide findings, and docs/58 status. This doc holds the findings from this scope that
weren't merged upward.

**Scope:** `/leaderboard` + `/leaderboard/[quizKey]`, `/friends` + `src/components/friends/**`,
`/saved-words` + `src/components/saved-words/**`, and `src/app/api/{friends,leaderboard,saved-words}/**`
(response-shape/error-handling only, not a security audit).

This scope's `<title>` finding is merged into docs/61's Merged finding 1 — not repeated here.
Docs/58's 58-2 (`SavedWordsProvider` resync) was re-verified fixed; 58-3/58-4 were re-verified still
open and are folded into finding 1 below under the docs/60 confirm/undo lens rather than re-reported
as new.

## Interactions

**1. Medium — ✅ Fixed. No confirmation or Undo on removing a saved word, unlike the symmetric `save()`
action.** [SavedWordsPanel.tsx:31-39](../src/components/saved-words/SavedWordsPanel.tsx) (`remove()`),
`:107-116` (the button) fires `DELETE /api/saved-words/:id` immediately with no confirm step and no
Undo toast, while `save()` ([context.tsx:78-91](../src/lib/saved-words/context.tsx)) explicitly ships
one. This is the same root cause as docs/58's still-open **58-3/58-4** — `remove()` only touches
local `list` state, never the shared `SavedWordsContext.saved` map, so a removed word can't be
re-saved elsewhere without a reload — re-verified still open here, not re-discovered, just folded
into this finding under the new lens (also covers 58-7's silent no-op on a non-OK response). **Fix:**
show a toast with Undo after a successful remove (re-POST the same word), and have `remove()` also
update the shared context's `saved` map on success.
**Fixed** in `b2c5458` — `remove()` now shows an Undo toast (re-POSTing the same word) and syncs the
shared `SavedWordsContext.saved` map on success, which also resolves docs/58's 58-3/58-4/58-7 (see
docs/61's docs/58-status note). `context.tsx`'s `save()` dedup check also switched to read a ref
instead of closed-over state, since the Undo toast can outlive the render that created it
(follow-up lint fix in `569b4b2` moved that ref sync into a `useEffect`).

**2. Medium — ✅ Fixed. No `aria-live` on friend-request error text, and zero announcement on success.**
[FriendRequestRow.tsx:65](../src/components/friends/FriendRequestRow.tsx),
`AddFriendForm.tsx:63` both render a plain `<p>` with no `role="alert"`. On success there's no toast
or live region at all — the UI just `router.refresh()`s. A screen-reader user gets no confirmation
that Accept/Ignore/Add Friend worked. **Fix:** add `role="alert"` to the error paragraphs; route
success feedback through the app's existing `ToastProvider` instead of a silent refresh.
**Fixed** in `b2c5458` — error paragraphs get `role="alert"`; Accept/Ignore/Add-friend now announce
success via the app's existing `ToastProvider` instead of a silent refresh.

**3. Low — ✅ Fixed. Accept/Ignore buttons don't change label while in flight, unlike every sibling
component in this scope.** `FriendRequestRow.tsx:48-63` only dims/disables during `submitting`; the
label stays "Accept"/"Ignore", while `AddFriendForm.tsx:60` ("Sending…") and
`SavedWordsToggle.tsx:49,62` ("Turning on…"/"Turning off…") both follow docs/60's ellipsis-loading
convention in the same feature area. **Fix:** swap to "Accepting…"/"Ignoring…" while in flight.
**Fixed** in `b2c5458` — swapped to "Accepting…"/"Ignoring…" while in flight.

**4. Medium — ✅ Fixed. Outgoing friend requests are a dead end, no cancel action exists anywhere.**
[friends/page.tsx:44-59](../src/app/friends/page.tsx) renders "waiting" as a static `<span>` — no
button. Confirmed via grep across `src/app/api/friends/**`: no cancel/delete route for a pending
*outgoing* row exists at all (only `accept`/`ignore`, both scoped to the receiver). A misclick or
change of mind on Add Friend has zero recovery path. **Fix:** add a Cancel control on outgoing rows
plus a route that deletes the caller's own pending row.
**Fixed** in `b2c5458` — new `OutgoingRequestRow` component with a Cancel control, backed by a new
`POST /api/friends/requests/[id]/cancel` route (mirrors the existing `ignore` route's method/shape,
but deletes the row rather than status-updating it, scoped to the caller's own pending request).

**Checked clean:** keyboard operability of Accept/Ignore and the Remove control (all real
`<button type="button">`, natively Tab/Enter/Space-operable). Global/Friends and mode/level tabs are
genuine `<Link>`s (Cmd/Ctrl-click, right-click work correctly). Scope/level/mode/quizKey are all
deep-linkable via query params/path. Submit-button disable timing is correct everywhere in scope —
enabled until the request starts, disabled only for the in-flight duration.

## Content

**5. Medium — ✅ Fixed. No error state anywhere in this scope.** Confirmed repo-wide: zero `error.tsx` files
exist under `src/app` at all. A thrown error in `getLeaderboard`/`getFriendsData`/
`getSavedWordsForList` falls through to Next's generic default error screen. **Fix:** add a scoped
`error.tsx` to `src/app/leaderboard/`, `src/app/friends/`, `src/app/saved-words/`.
**Fixed** in `b2c5458` — `error.tsx` added to all three routes.

**6. Medium — ✅ Fixed. No `<title>` reflects context.** Merged into docs/61's Merged finding 1 — see
docs/61 for the fix commits.

**7. Medium — ✅ Fixed. Tab links carry no semantic "current" state for assistive tech.**
[leaderboard/[quizKey]/page.tsx:46-51](../src/app/leaderboard/[quizKey]/page.tsx) (Global/Friends),
`leaderboard/page.tsx:66-80` (mode tabs, level cards) — active vs. inactive is conveyed only through
pill styling, no `aria-current`. A screen-reader user tabbing through has no way to know which tab
is currently selected. **Fix:** `aria-current={active ? "page" : undefined}` on each tab link.
**Fixed** in `b2c5458`, exactly as recommended.

**8. Low — ✅ Fixed. Unbounded display names aren't defended against in either list.**
[UserBadge.tsx:9](../src/components/friends/UserBadge.tsx) has no `truncate`/`max-w`; no length
validation exists anywhere for the username/displayName field. A very long name would stretch the
leaderboard table/friend rows unpredictably. **Fix:** cap length at signup and/or add `truncate` +
a `title` attribute to `UserBadge`'s name span.
**Fixed** in `b2c5458` — `truncate` + a `title` attribute added to `UserBadge`'s name span.

**Checked clean:** empty states ("No attempts yet…", "No friends yet.", "No saved words yet…") are
all designed, in-context, each with an implicit next step. The current-user leaderboard row
highlight is **not** color-only — `LeaderboardTable.tsx:38-48` pairs the highlight with a text label
("(you)"), a genuine redundant-status-cue done right. (Separate nuance, not a violation: docs/09
calls this "pinned," but the row highlights in place rather than duplicating at a sticky position if
scrolled off-screen — a docs-wording overstatement, not a checklist gap.) Tabular numbers already
correctly applied to rank and score columns.

## Forms

**9. Medium — ✅ Fixed. Add-friend username input has no associated `<label>`.**
[AddFriendForm.tsx:51-57](../src/components/friends/AddFriendForm.tsx) — only a placeholder, no
`<label>`/`aria-label`. **Fix:** add a visually-hidden `<label htmlFor="username">Username</label>`
(or `aria-label="Username"`).
**Fixed** in `b2c5458` — a visually-hidden `<label>` added.

**10. Low — ✅ Fixed. Placeholder substitutes for the missing label instead of showing an example, and skips
the ellipsis convention.** Same input — "Username" names the field rather than showing an example.
**Fix:** once a real label exists (#9), change the placeholder to an example like `e.g. moli88…`.
**Fixed** in `b2c5458` — placeholder changed to `e.g. moli88…`.

**11. Low — ✅ Fixed. Missing `autocomplete`/`name`, and `spellcheck` not disabled.** Same input — no
`name="username"`/`autoComplete="username"`, no `spellCheck={false}` despite being a literal
username field. **Fix:** add all three.
**Fixed** in `b2c5458` — all three added.

Checked clean: Enter-to-submit works via a real `<form onSubmit>` wrapping the single input+button.

## Design

**12. Medium — ✅ Fixed. `--accent` colors the "saved" check icon — a new instance of the same violation
class docs/58's finding 58-9 already flagged (and fixed) at a different call site.**
[SaveWordButton.tsx:47](../src/components/SaveWordButton.tsx) — `saved ? "text-accent" : ...` on the
check icon. `--accent` on `--surface` computes to ~3.16:1 (same math as 58-9), and docs/10 states
`--accent` "never colors body text, links, secondary buttons, or decoration." 58-9 only covered
`ToastProvider.tsx`'s Undo text — this is a separate call site introduced by the same feature and
never covered by that fix. **Fix:** swap to `--accent-secondary` (already brightened past AA per
docs/56/docs/10), same remedy as 58-9.
**Fixed** — but in `23de7d5` specifically (the shared cross-cutting commit for docs/61's merged
findings), not in this scope's own `b2c5458` fix commit; landed as part of the same central
hit-target/contrast pass rather than a separate change. Swapped to `--accent-secondary`, same remedy
as 58-9.

Checked clean: cards/buttons in scope pair a semi-transparent border with a shadow, consistent with
"crisp borders"; hover states increase contrast over rest state, consistent with docs/60's
interaction-contrast rule.

## Animations, Layout, Performance, Vercel-specific — all checked, clean

**Animations:** nothing in scope animates beyond a plain `transition-colors` on tabs/cards/buttons —
no `transition: all`, nothing needing a reduced-motion variant.

**Layout:** all four pages use centered max-width containers with flex/grid — no JS-measured
layout, sane ultra-wide behavior, and the two data tables use `overflow-x-auto` only for genuine
narrow-viewport overflow.

**Performance:** no images in scope; no lists large enough at this app's actual scale to need
virtualization (inventing that finding here would be exactly the "feature the app doesn't need"
docs/51 warns against). Every mutating route in scope is a single/few Prisma calls, not a chain
likely to blow the 500ms budget from static reading alone.

**Vercel-specific / Copywriting:** button/heading copy in scope ("Send request," "Turn on Saved
Words," "Accept," "Ignore") is Title Case, active-voice, unambiguous.

## Aside: API-scope observations (response-shape/error-handling only, not a security audit)

- **`GET /api/friends`** has zero callers anywhere in `src/` (grep-confirmed) — `friends/page.tsx`
  reads `getFriendsData` server-side directly instead. Not a docs/60 item, but worth flagging as
  dead code (same class docs/45 §3 already calls out) — Low, an unused, undocumented route could
  mislead a future contributor into thinking it's load-bearing. **✅ Fixed** in `b2c5458` — the
  route was deleted.
- The Accept/Ignore/Add-friend fetches already correctly wrap `fetch` in try/catch and check
  `res.ok` before proceeding (a fix already documented, referencing docs/44) — genuinely solid; the
  only gaps are the polish items above (#2, #3), not missing error handling itself.

## Summary

Zero High. **7 Medium** in this doc (remove-word confirm/undo, friend-request announcements,
outgoing-request dead end, missing error states, tab `aria-current`, add-friend label, SaveWordButton
contrast) plus **1 more merged into docs/61**. **4 Low** plus the dead-route aside. Animations,
Layout, Performance, and Vercel copywriting all checked clean.
