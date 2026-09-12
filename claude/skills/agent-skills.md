# Agent Skills (addyosmani) — setup

https://github.com/addyosmani/agent-skills

25 production-grade workflow skills covering the full dev lifecycle (Define →
Plan → Build → Verify → Review → Ship), plus slash commands
(`/spec`, `/plan`, `/build`, `/test`, `/review`, `/ship`, etc.) and specialist
agent personas (code-reviewer, test-engineer, security-auditor,
web-performance-auditor).

## Install (run in the target project)

Native Claude Code path — install via the plugin marketplace, which drops
workflow files into `.claude/commands/`:

```
/plugin marketplace add addyosmani/agent-skills
/plugin install agent-skills
```

(Check the repo README for the current exact marketplace/plugin name if this
has changed.) Non-Claude agents use the `AGENTS.md` + `add-skill` CLI path
documented in the repo.

## When to use

Not design-specific — this is a general engineering-workflow pack. Use it
when a project wants enforced quality gates (specs before code, review
before merge, evidence before shipping) rather than ad-hoc prompting. Good
default to install project-wide alongside the design-specific skills above.
