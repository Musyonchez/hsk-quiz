# OmniRoute — setup

https://github.com/diegosouzapw/OmniRoute

Local AI gateway unifying 352 providers/1200+ models behind one endpoint,
with automatic fallback, cost-aware routing, and prompt compression.
Integrates with Claude Code, Cursor, Cline, Codex, OpenCode, Copilot via MCP.

## Install (run in the target environment, not per-project)

This is a machine/environment-level gateway, not something dropped into a
single repo. Pick one deployment target from the repo's README:

- Docker (multi-arch image) — simplest for a dev machine or server
- Electron desktop app — GUI, good for local-only use
- PWA / Termux build — mobile

After it's running, point the coding agent's MCP config at OmniRoute's local
endpoint instead of (or alongside) direct provider API keys. Zero-config
"auto model" mode works without any API keys on first run if you just want
to try it.

## When to use

When a workflow spans multiple LLM providers and you want one place to
manage fallback/cost/rate-limits instead of per-tool provider setup. Not
project-specific like the skills above — set it up once per machine/team and
every project's agent can use it.
