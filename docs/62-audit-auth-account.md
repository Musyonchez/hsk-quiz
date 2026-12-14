# Audit round 6, companion: Auth & account vs. docs/60

Part of [61-audit-2026-09-13.md](61-audit-2026-09-13.md) — start there for the round's overview,
merged app-wide findings, and docs/58 status. This doc holds the auth-scope findings that weren't
merged upward.

**Scope:** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/account`,
`src/components/auth/**`, and the header-level bits of `src/components/layout/**` (`AppHeader`,
`MobileNav`, `HeaderHeightVar`).

Two of this scope's findings (no page-specific `<title>`, no skip-link) are merged into docs/61's
"Merged finding 1/2" — not repeated here.

## Interactions

**Medium — ✅ Fixed. Password-visibility toggle's hit target is 24px, under the 44px mobile minimum.**
[PasswordField.tsx:47](../src/components/auth/PasswordField.tsx) — a 24×24px button with no padding
to expand the actual hit area. Renders on every password field in this scope: login, register,
reset-password (×2), change-password (×3) — seven instances across five pages.
**Fix:** keep the visible icon at its current size but expand the button's tappable box (e.g.
`min-h-11 min-w-11`) without moving the icon.
**Fixed** in `aea81fb`, exactly as recommended.

**Low — ✅ Fixed. Mobile nav drawer has no Escape-to-close or click-outside-to-close.**
[MobileNav.tsx:11-36](../src/components/layout/MobileNav.tsx) only closes via re-clicking the
hamburger or clicking a link/button inside it — no `keydown` listener, no outside-click handler.
`LogoutButton.tsx:45-52`'s own dialog, in the same header tree, already has both.
**Fix:** mirror `LogoutButton`'s pattern — Escape closes and refocuses the hamburger; outside
pointerdown closes too.
**Fixed** in `aea81fb`, mirroring `LogoutButton`'s pattern as recommended.

**Low — ✅ Fixed. Hamburger button is 40px, just under the 44px mobile minimum.**
[MobileNav.tsx:21](../src/components/layout/MobileNav.tsx) — `h-10 w-10`. **Fix:** `h-11 w-11`.
**Fixed** in `aea81fb`.

**Low — ✅ Fixed. Autofocus is inconsistent: reset-password and account's change-password form never
autofocus their first field.** `PasswordField` never accepts an `autoFocus` prop, so
[ResetPasswordForm.tsx:81-88](../src/components/auth/ResetPasswordForm.tsx) and
[ChangePasswordForm.tsx:56-61](../src/components/auth/ChangePasswordForm.tsx) structurally can't
autofocus, unlike login/register/forgot-password which all autofocus correctly. **Fix:** add an
optional `autoFocus?: boolean` to `PasswordField`, forward it, set it on each form's first field.
**Fixed** in `aea81fb`, exactly as recommended.

**Low — ✅ Fixed. Auth text inputs use `:focus`, not `:focus-visible`.** `login/page.tsx:71`,
`register/page.tsx:78,89`, `forgot-password/page.tsx:76`, `PasswordField.tsx:41` — all
`focus:border-focus-ring`, so a mouse click shows the same highlight a keyboard Tab would. This is
an app-wide pattern, not unique to auth — `CustomQuizPicker.tsx:330` already correctly uses
`peer-focus-visible` elsewhere in the codebase, so the distinction is known, just not applied here.
**Fix:** swap `focus:` → `focus-visible:` on the five call sites above.
**Fixed** in `aea81fb` — all five call sites swapped to `focus-visible:`.

**Checked clean:** loading buttons keep a descriptive, ellipsis-suffixed label during submission
("Logging in…", "Creating account…", "Sending…", "Saving…"). Links use `<Link>`, never a
button/div standing in for navigation. No drag/gesture surface. Paste is never blocked on any
input. Logout's confirm dialog already has a proper focus trap, Escape handling, and focus
restoration.

## Animations

Checked clean — no keyframe/JS-driven animation in this scope, only `transition-colors` (explicit
property list, never `transition: all`). Nothing here needs a `prefers-reduced-motion` variant.

## Layout

Checked clean, with one caveat: card/input layout is consistent across all five pages and radii
nest correctly, but pixel-level optical alignment can't be verified from source alone and wasn't
independently confirmed by rendering.

## Content

**Medium — ✅ Fixed. No `<title>` reflects context.** Merged into docs/61's Merged finding 1 — see
docs/61 for the fix commits.

**Medium — ✅ Fixed. No "Skip to content" link.** Merged into docs/61's Merged finding 2 — see
docs/61 for the fix commits.

**Low — ✅ Fixed. Straight apostrophes in three error strings, inconsistent with the rest of this same
scope.** [register/page.tsx:22](../src/app/register/page.tsx) ("Passwords don't match."),
`ResetPasswordForm.tsx:26` (same text), `ChangePasswordForm.tsx:23` ("New passwords don't match.").
Other copy in the same scope already gets this right (`forgot-password/page.tsx:49`,
`LogoutButton.tsx:109`). **Fix:** change these three to curly `'`.
**Fixed** in `aea81fb` — all three swapped to curly `'`.

**Checked clean:** redundant status cues (errors/success always paired with explicit text, not
color alone); icon-only buttons have `aria-label`; real ellipsis character used everywhere loading
states appear; all states (empty/error/invalid-token/sent) designed on `forgot-password`/
`reset-password`.

## Forms

**Medium — ✅ Fixed. No `name` attribute on any auth input.** `login/page.tsx:64-71`,
`register/page.tsx:71-79,83-90`, `forgot-password/page.tsx:69-77`, `PasswordField.tsx:33-41` (every
password field across all five forms). docs/37 added `autocomplete` to all of these but never added
`name` — confirmed zero `name=` attributes exist anywhere in scope. **Fix:** add
`name="username"`/`"email"`/`"password"`/`"new-password"` alongside the existing `autocomplete`
values.
**Fixed** in `aea81fb` — `name` added alongside every existing `autocomplete` value.

**Medium — ✅ Fixed. Error messages are never announced to assistive tech and focus never moves to
them.**
`login/page.tsx:86`, `register/page.tsx:108`, `forgot-password/page.tsx:79`,
`ResetPasswordForm.tsx:96`, `ChangePasswordForm.tsx:77` — every one is a plain `<p>`, zero
`aria-live`/`role="alert"` anywhere in scope, no `.focus()` call on failure. A screen-reader user
who fails to log in or mismatches a confirm-password field gets no announcement at all. **Fix:**
give the error paragraph `role="alert"` and call `.focus()` on it (or the relevant field) on each
failure branch.
**Fixed** in `aea81fb` — `role="alert"` plus focus-on-failure added to all five forms.

**Low — ✅ Fixed. No spellcheck override on username/identifier fields.** `login/page.tsx:64-71`,
`register/page.tsx:71-79` — no `spellCheck` prop anywhere in scope. **Fix:** `spellCheck={false}`.
**Fixed** in `aea81fb`.

**Low — ✅ Fixed. Inputs aren't trimmed before submission.** `login/page.tsx:23-25`,
`register/page.tsx:30-35`, `forgot-password/page.tsx:19-22` — zero `.trim()` calls. A pasted email
with a trailing space silently fails with a generic error and no hint the cause is whitespace.
**Fix:** `.trim()` these values at the top of each `handleSubmit`.
**Fixed** in `aea81fb` — login/register/forgot-password inputs now `.trim()`ed.

**Low — ✅ Fixed. No unsaved-changes warning on `/account`'s password form.**
`ChangePasswordForm.tsx` — zero `beforeunload` matches anywhere in `src`. **Fix:** track a `dirty`
flag and add a `beforeunload` handler while any field is non-empty.
**Fixed** in `aea81fb`.

**Low — not fixed, deliberately deferred. No idempotency key on any mutating auth call.** The
disable-during-flight half of docs/60's "Submission rule" is correctly implemented everywhere; only
the idempotency-key half is missing. Low priority — better-auth's client doesn't expose an obvious
hook for one, and a duplicate attempt fails safely server-side.
**Still not done, and that's intentional, not an oversight** — confirmed still absent after the
`aea81fb` fix pass. No idempotency-key hook exists in better-auth's client, and this is the lowest
priority item in this doc, so it was knowingly left out of scope rather than missed.

**Checked clean:** every control has a proper `<label>`; submit buttons are never pre-disabled for
incomplete forms; correct `type`/`autoComplete` values already set per docs/37; no placeholders
exist in this scope; no native `<select>` in scope; 2FA is a documented, deliberate deferral
(docs/37), not a gap.

## Performance

Checked clean / not independently measurable from source. No images in scope. Fonts load via
`next/font` (self-preloading). No large lists, no heavy computation, no video. Live latency/CPU
throttling behavior wasn't tested in this pass — flagged unverified rather than asserted.

## Design

Checked clean. `theme-color` matches `--background`; nested radii compliant; hover/focus states add
contrast rather than reduce it; error/success text colors already re-tuned for AA contrast per
docs/56 and that fix holds here. `color-scheme` isn't set on `<html>` anywhere in the app, but this
scope has no native `<select>`/checkbox/radio where it would visibly matter — noted as a global,
not auth-specific, item.

## Vercel-specific — Copywriting

**Low — ✅ Fixed. Fallback error copy states failure without guiding the exit.** `login/page.tsx:30`
("Login failed."), `register/page.tsx:40` ("Registration failed."),
`ChangePasswordForm.tsx:40` ("Couldn't change your password.") — these are edge-case fallbacks for
when better-auth's response omits a message; the common-case messages are already pre-worded by
better-auth itself. By contrast `forgot-password/page.tsx:32` and `ResetPasswordForm.tsx:41` already
match docs/60's own example. **Fix:** give the three fallbacks above matching actionable phrasing.
**Fixed** in `aea81fb` — all three reworded to match the existing actionable-phrasing pattern.

**Low, likely deliberate — headings/buttons use sentence case, not Title Case.** Applied with total
consistency across the whole scope, reading as an intentional house style rather than an oversight
— flagged for completeness against the checklist, not as a recommended rename.

**Checked clean:** active voice throughout; second person; no ambiguous button labels.

## Summary

Zero High. **3 Medium** in this doc (password-toggle hit target, missing `name` attributes, error
announcements) plus **2 more merged into docs/61**. **6 Low.** Animations, Performance, and most of
Design/Forms/Interactions checked clean as detailed above.
