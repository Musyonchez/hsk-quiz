# Taste Skill

URL: https://www.tasteskill.dev/

## Summary

Taste Skill is a free, open-source frontend "skill" for AI coding agents, distributed as a `SKILL.md` file installable via `npx skills add Leonxlnx/taste-skill`. It's built by Leon Lin and blueemi. Its purpose is to stop AI coding agents from producing generic, template-like ("AI slop") UI output by injecting concrete design direction and execution rules into the agent's workflow. It works across multiple AI coding tools rather than being tied to one vendor. The project is currently on an experimental V2, a rewrite focused on inferring design briefs and selecting appropriate design systems automatically. Tagline: "Less slop, designs pop."

## Key Features

- Distributed as a `SKILL.md` file compatible with the "skills" convention used by several AI coding agents
- Works with Cursor, Claude Code, Codex, Gemini CLI, v0, Lovable, OpenCode, and AI Studio via one install command
- Multiple skill variants for different aesthetics (brutalist, minimalist, soft, and a redesign-focused variant)
- Design-system mapping: picks frameworks/approaches based on project needs
- Dark mode protocol for consistent dual-theme output
- Pre-flight quality checks run before final output is delivered
- Image-to-code capability with design reference generation
- Audit-first protocol for redesigning existing projects
- Free and fully open source

## Why It's Relevant

It's a concrete, real-world example of the "Agent Skills" pattern (a `SKILL.md` dropped into an agent's context to steer behavior) applied specifically to frontend/UI generation, and it explicitly lists Claude Code as one of its supported platforms. For anyone using Claude Code for frontend work, it's a ready-made, no-cost skill that can be installed to improve default UI/design quality instead of writing custom design guidance from scratch.
