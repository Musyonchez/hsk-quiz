# Toolbox `claude/` folder: what to do with each item

The `claude/` folder at the repo root is a portable, project-neutral import from
[toolbox](https://github.com/Musyonchez/toolbox) — design references and skill-setup guides, not
written about hsk-quiz specifically (see `claude/README.md`). This doc records, for each of its 7
files, what implementing it in *this* project would actually mean, and the decision made about it.
It's a one-time implementation decision, not a living reference — see
[docs/README.md](README.md) for the tier this belongs in.

Context that shapes every decision below: hsk-quiz already has an established, opinionated design
system ([08-ui-ux.md](08-ui-ux.md) for the component inventory/visual language,
[10-color-palette.md](10-color-palette.md) for the actual "ink / paper / seal" palette), an active
recurring UI/UX audit cadence (docs/40 through docs/58), and two prior findings that the codebase
tends toward duplication/over-engineering if left unchecked
([46-quiz-runner-duplication-refactor.md](46-quiz-runner-duplication-refactor.md),
[50-full-sweep-audit-2026-08.md](50-full-sweep-audit-2026-08.md)). Anything that would generate UI
from scratch or add general tooling gets weighed against that state, not against a blank-project
default.

## `reference/web-interface-guidelines.md`

**What it is:** Vercel's full UI/UX/accessibility/performance checklist (Interactions,
Animations, Layout, Content, Forms, Performance, Design, Vercel-specific), copied verbatim — no
install step, just a reference doc.

**Fit:** Good fit, and distinct from what's already here. docs/08 and docs/10 describe *this
app's* actual, already-decided visual language and palette; they don't function as a general
audit checklist for things like focus-ring behavior, form submission rules, or reduced-motion
handling. This checklist is complementary rather than duplicative — it's guidance for *how* to
build/review UI in general, which the existing docs don't cover.

**Decision: IMPLEMENTED.** Imported verbatim into
[60-web-interface-guidelines.md](60-web-interface-guidelines.md) as a new living-reference doc
(tier 1 in docs/README.md), with a provenance header cross-referencing docs/08 and docs/10 the
same way docs/54 cross-references them. AGENTS.md has also been pointed at it (handled by the
calling process, not part of this doc's edits) so agents apply it during UI generation/review, not
just during audits.

## `reference/design-md.md`

**What it is:** Explains the `DESIGN.md` format — a portable brand/product design spec (colors,
typography, spacing, components) pulled from awesome-design-md or getdesign.md, so an agent can
generate or restyle a UI to match an external brand's look without a Figma export.

**Fit:** Not a fit right now. Its entire purpose is to give an agent a design system to match when
a project *doesn't* have one yet, or wants to reskin toward a specific external brand. hsk-quiz
already has both — docs/08 defined the visual language up front specifically to avoid retrofitting
a look after pages existed, and docs/10 replaced a generic placeholder palette with the deliberate
"ink / paper / seal" system. Pulling in an external `DESIGN.md` would mean picking a brand to
imitate, which isn't a live need.

**Decision: DEFERRED, not applicable right now.** Nothing to do today. Worth revisiting only if a
future rebrand/reskin ever wants a portable brand spec to start from instead of hand-extending the
existing palette.

## `skills/tasteskill.md`

**What it is:** The Taste Skill (`Leonxlnx/taste-skill`) — injects concrete design direction
(aesthetic variants, dark-mode protocol, pre-flight quality checks, image-to-code) to stop agents
from producing generic "AI slop" UI.

**Fit:** Good fit. Its stated use case — "any time a project needs frontend/UI generation" — is
exactly this project's ongoing situation: hsk-quiz gets UI work generated across audit rounds and
feature plans (docs/57's Saved Words, docs/48's progressive reveal, etc.), and the risk isn't "no
design system" (there is one) but drifting off it toward generic patterns during that generation.
Keeping future UI work on-brand rather than reverting to generic templates is directly useful
here.

**Decision: IMPLEMENTED.** Installed via `npx skills add Leonxlnx/taste-skill` — run in parallel by
the calling process alongside this doc being written; not something this doc's author verified
directly. No further action needed once installed; it activates automatically in future sessions
in this repo.

## `skills/ponytail.md`

**What it is:** Ponytail (`dietrichgebert/ponytail`) — biases an agent toward the minimum code
necessary (decision ladder: skip → reuse → standard lib → native feature → minimal custom code)
instead of over-engineering, plus `/ponytail-review`, `/ponytail-audit`, `/ponytail-debt`
commands.

**Fit:** Relevant in spirit — very much so. docs/46 found the four quiz runners had duplicated an
entire `ToolbarButton` component and results-screen JSX byte-for-byte; docs/50 found *more*
duplicated private `shuffle` implementations and a shadow `ToolbarButton` on top of that, in the
same full-sweep pass that also covered file-structure and duplication concerns generally. That's
exactly the failure mode Ponytail targets. But its own setup doc (`claude/skills/ponytail.md`)
says explicitly: "Check the repo README for the current one-line install command, since it may
change" — there's no pinned command to run automatically, unlike Taste Skill's stable
`npx skills add`.

**Decision: DEFERRED.** Not installed automatically because the install command isn't pinned.
Documented here as a manual follow-up:

1. Check `https://github.com/dietrichgebert/ponytail`'s README for the current install command
   (as of the toolbox notes, distributed as an npm-installable CLI).
2. Run it against this repo.
3. When prompted for an intensity mode, choose **`full`** — per `claude/skills/ponytail.md`'s own
   guidance, `full` is "a reasonable default," and hsk-quiz doesn't fit the `lite` case (a
   codebase with conventions so strong they shouldn't be second-guessed) given the repeated
   duplication findings above, nor does it need `ultra` (meant for greenfield projects, not an
   established app with an audit trail).
4. Once installed, `/ponytail-audit` is a reasonable thing to run as (or alongside) a future
   full-sweep audit round.

## `skills/agent-skills.md`

**What it is:** The `addyosmani/agent-skills` plugin — 25 workflow skills covering the full dev
lifecycle (Define → Plan → Build → Verify → Review → Ship) plus slash commands (`/spec`, `/plan`,
`/build`, `/test`, `/review`, `/ship`) and specialist personas (code-reviewer, test-engineer,
security-auditor, web-performance-auditor).

**Fit:** Plausibly useful generally (enforced quality gates instead of ad-hoc prompting), but
installing it requires interactive Claude Code commands:

```
/plugin marketplace add addyosmani/agent-skills
/plugin install agent-skills
```

These are slash commands typed by a human in an interactive Claude Code session — there's no
equivalent an agent running from a background/non-interactive task can invoke on its own.

**Decision: DEFERRED.** Documented as a manual follow-up for whoever next has an interactive
Claude Code session open against this repo: run the two `/plugin` commands above (checking the
repo README first in case the marketplace/plugin name has changed since the toolbox notes were
written).

## `skills/graphify.md`

**What it is:** Graphify (`Graphify-Labs/graphify`, PyPI package `graphifyy`) — turns a codebase
into a queryable knowledge graph via local tree-sitter AST parsing, for natural-language structural
navigation ("what calls what") instead of grep/semantic search.

**Fit:** Low value right now. It's aimed at large or unfamiliar codebases where structural
understanding is hard to get from search alone. hsk-quiz is a modest-sized Next.js app, and — as
this exact audit trail demonstrates — unusually thoroughly documented for its size: docs/05
(architecture/schema/folder layout), docs/09 (every route), and the docs/40-58 audit series
already give an agent (or a new contributor) most of the structural map Graphify would derive from
parsing the code itself. It's also a Python/pip dependency in an otherwise Node/Next.js project,
which is its own bit of environment overhead to justify.

**Decision: DEFERRED / likely not needed.** Nothing to install now. Revisit if the codebase grows
substantially larger than its current scope, or if a new contributor's onboarding turns out to
need more structural-navigation help than the existing docs provide.

## `skills/omniroute.md`

**What it is:** OmniRoute (`diegosouzapw/OmniRoute`) — a local AI gateway unifying many
providers/models behind one endpoint with fallback and cost-aware routing, deployed once per
machine/environment (Docker, Electron, or PWA/Termux), not per project.

**Fit:** Not applicable to a per-project decision at all. Its own setup doc is explicit that this
is machine/environment-level infrastructure, orthogonal to any single repo — there's no version of
"implement this in hsk-quiz" that means anything, the same way there's no per-project version of
"implement your OS."

**Decision: NOT APPLICABLE.** No action for this repo. It stays in `claude/` for reference only, in
case whoever manages the underlying dev environment wants to consider it independently of any
specific project.

## Follow-ups

- [ ] Install Ponytail (`dietrichgebert/ponytail`) — check its README for the current install
  command, run it against this repo, and select `full` intensity mode.
- [ ] Run `/plugin marketplace add addyosmani/agent-skills` and `/plugin install agent-skills` in
  an interactive Claude Code session against this repo.
- [ ] Revisit Graphify (`pip install graphifyy`) if the codebase grows much larger or a new
  contributor needs more structural-navigation help than docs/05, docs/09, and the audit series
  currently provide.
