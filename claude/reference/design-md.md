# DESIGN.md brand specs

`DESIGN.md` is a plain-markdown format for describing a brand/product's visual
design system (colors, typography, spacing, components, layout principles) so
an AI coding agent can generate or restyle a UI to match it — no Figma export
or design-token JSON needed.

Two sources host pre-made files, too many to vendor here in bulk:

- **awesome-design-md** (open source, MIT): https://github.com/voltagent/awesome-design-md
  70+ files for brands like Stripe, Apple, Vercel, Tesla, Notion, Linear, Shopify.
- **getdesign.md** (hosted, same maintainers): https://getdesign.md/
  550+ files, plus custom generation for a specific/proprietary site and
  starter kits for scaffolding a full app around a chosen design reference.

## How to use in a project

1. Pick (or generate) the `DESIGN.md` matching the target aesthetic.
2. Download it into the project root (or `docs/`), e.g.:
   ```
   curl -o DESIGN.md https://raw.githubusercontent.com/voltagent/awesome-design-md/main/design-md/<brand>.md
   ```
3. Point the agent at it (mention it in the prompt, or reference it from
   `AGENTS.md`/`CLAUDE.md`) before generating or restyling UI.

If no existing file matches the target brand, request/generate one via
getdesign.md rather than hand-writing a design spec from scratch.
