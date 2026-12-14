# claude/

Universal, drop-into-any-project folder for agent-facing design references and
tool/skill setup guides discovered while researching the toolbox. Two tiers:

## `reference/`

Content that can be copied straight into a project as-is — no install step.
Point the agent at these files directly (or wire them into `AGENTS.md` /
`CLAUDE.md`).

- [web-interface-guidelines.md](reference/web-interface-guidelines.md) —
  Vercel's full UI/UX/accessibility/performance checklist, verbatim.
- [design-md.md](reference/design-md.md) — how to pull a brand-matching
  `DESIGN.md` spec from awesome-design-md / getdesign.md.

## `skills/`

Things that are actual tools/skills requiring installation or setup in the
target project or environment — not content to copy, but instructions for an
agent to set them up when a project wants them.

- [tasteskill.md](skills/tasteskill.md) — stops generic "AI slop" UI output.
- [ponytail.md](skills/ponytail.md) — biases agents toward minimal code.
- [agent-skills.md](skills/agent-skills.md) — full dev-lifecycle workflow pack.
- [graphify.md](skills/graphify.md) — codebase-to-knowledge-graph tool.
- [omniroute.md](skills/omniroute.md) — multi-provider AI gateway (machine-level, not per-project).

## `docs/`

Raw research notes behind `reference/` and `skills/` — one file per
investigated link, kept for provenance. Not meant to be dropped into a
project; see [docs/01-hold.md](docs/01-hold.md) for the original link list.

## Usage pattern

Drop `reference/` and `skills/` into a project (or symlink them) and tell the
agent working there to read this README first. It decides which reference
files to load directly and which skills are worth installing for that
project's needs.
