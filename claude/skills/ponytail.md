# Ponytail — setup

https://github.com/dietrichgebert/ponytail

Biases the agent toward writing the minimum code necessary (decision ladder:
skip → reuse → standard lib → native feature → minimal custom code) instead
of over-engineering. Works across 20+ agents/IDEs including Claude Code,
Codex, Copilot CLI, Cursor, Windsurf.

## Install (run in the target project)

Follow the repo's installer — it writes rule files in whatever format the
target agent reads (`AGENTS.md`, `.cursor/rules`, `.clinerules`, or Claude
Code's own skill/rule convention). Check the repo README for the current
one-line install command, since it may change; as of this writing it's
distributed as an npm-installable CLI.

Pick an intensity mode when installing: `lite`, `full`, `ultra`, or `off`.
`full` is a reasonable default; use `ultra` for greenfield projects where
minimalism matters most, `lite` if the codebase already has strong
conventions you don't want second-guessed.

## Commands once installed

- `/ponytail-review` — audit a diff before committing
- `/ponytail-audit` — full repo scan for over-engineering
- `/ponytail-debt` — track deferred optimizations

## When to use

Any project where agent-generated diffs have tended toward unnecessary
abstractions, dependencies, or boilerplate. Not a design/UI tool — this is
general code-quality discipline, complements the design skills rather than
overlapping with them.
