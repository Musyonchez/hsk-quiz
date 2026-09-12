# Taste Skill — setup

https://www.tasteskill.dev/ · https://github.com/Leonxlnx/taste-skill

Stops agents from producing generic "AI slop" UI by injecting concrete design
direction (aesthetic variants, dark-mode protocol, pre-flight quality checks,
image-to-code) into the workflow. Works across Claude Code, Cursor, Codex,
Gemini CLI, v0, Lovable, OpenCode, AI Studio.

## Install (run in the target project)

```
npx skills add Leonxlnx/taste-skill
```

This drops a `SKILL.md` (and variant files for brutalist/minimalist/soft
aesthetics) into the project's skills directory. No further config needed —
Claude Code will pick it up automatically on the next session in that repo.

## When to use

Any time a project needs frontend/UI generation and has no existing design
system to follow. Pair with a [DESIGN.md](../reference/design-md.md) file
when the project should match a specific brand's look; use Taste Skill alone
when it just needs to avoid generic/templated output.
