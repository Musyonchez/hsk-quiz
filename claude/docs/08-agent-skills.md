# Agent Skills (addyosmani/agent-skills)

https://github.com/addyosmani/agent-skills

## Summary

A collection of "production-grade engineering skills" for AI coding agents, created by Addy Osmani. It packages the workflows, quality gates, and best practices that senior engineers apply across the software development lifecycle — spec writing, planning, implementation, testing, review, and shipping — as structured, reusable skill definitions rather than ad-hoc prompting. Each skill is a step-by-step workflow with verification gates and anti-rationalization checks meant to stop an agent from skipping the "senior engineering" parts of a task (surfacing assumptions, sizing changes, writing specs, leaving evidence, refusing to merge unreviewable work). It has 25 skills organized into six lifecycle phases, plus slash commands, specialist agent personas, and reference checklists. It integrates natively with Claude Code (marketplace install, `.claude/commands/`) as well as other agents via an `AGENTS.md`/`add-skill` CLI installation path. As of this writing it has ~93.6k GitHub stars and ~10k forks, created Feb 2026 with commits as recent as early Sep 2026 — indicating high, active adoption.

## Key contents (organized by lifecycle phase)

- **Define** — interview-me, idea-refine, spec-driven-development, constraint-driven-development
- **Plan** — planning-and-task-breakdown
- **Build** — incremental-implementation, test-driven-development, context-engineering, source-driven-development, doubt-driven-development, frontend-ui-engineering, api-and-interface-design
- **Verify** — browser-testing-with-devtools, debugging-and-error-recovery
- **Review** — code-review-and-quality, code-simplification, security-and-hardening, performance-optimization
- **Ship** — git-workflow-and-versioning, ci/cd-and-automation, deprecation-and-migration, documentation-and-adrs, observability-and-instrumentation, shipping-and-launch
- **Meta** — using-agent-skills (explains how to use the skill pack itself)
- **Slash commands** — `/spec`, `/plan`, `/build`, `/test`, `/constraints`, `/review`, `/webperf`, `/code-simplify`, `/ship`
- **Specialist agent personas** — code-reviewer, test-engineer, security-auditor, web-performance-auditor
- Seven reference checklists covering standard engineering practices

## Relevance

Directly usable with Claude Code's native Skill system — it installs via the Claude Code plugin marketplace and drops workflow files into `.claude/commands/`, giving ready-made, battle-tested skills for spec-driven development, code review, and shipping instead of writing custom skills from scratch. Its lifecycle structure (Define → Plan → Build → Verify → Review → Ship) is a useful reference model for organizing this toolbox's own Claude skills/playbooks.
