# awesome-design-md

URL: https://github.com/voltagent/awesome-design-md

## Summary

`awesome-design-md` (by VoltAgent) is a curated collection of `DESIGN.md` files — plain-text design system specifications extracted from popular brand websites and products. The idea, built on the DESIGN.md format popularized by Google Stitch, is that a single markdown file can capture a brand's visual language (colors, type, layout, components) in a way LLMs can parse directly, without needing Figma exports or JSON design tokens. The pitch is simple: "Drop a DESIGN.md into your project and let coding agents generate a matching UI." It has grown very rapidly (from ~4.4k stars within days of its March 2026 launch to roughly 114k+ stars by mid-2026), putting it among the top ~100-150 repos on GitHub by stars, with an active issue tracker and ongoing contributions.

## Structure and Contents

- `design-md/` — the core folder holding individual `DESIGN.md` files (70+), one per brand/product, organized loosely by category
- `README.md` — main documentation explaining the format and usage
- `CONTRIBUTING.md` — guidelines for adding new DESIGN.md files
- `LICENSE` — MIT licensed
- Categories/examples covered:
  - AI & LLM platforms (Claude, OpenAI, Mistral)
  - Developer tools (Cursor, Vercel, Warp)
  - Databases & DevOps (MongoDB, Supabase, PostHog)
  - E-commerce (Shopify, Nike, Airbnb)
  - Automotive (Tesla, Ferrari, BMW)
  - Media & tech (Apple, Spotify, The Verge)
  - Retro/nostalgic web design (Dell 1996, Nintendo 2001)
- Each `DESIGN.md` file typically contains: visual theme description, color palette, typography rules, component styling guidance, layout principles, elevation/depth system, design guardrails, responsive behavior notes, and agent-ready prompt snippets

## Why It's Relevant

Useful as a ready-made reference library when using coding agents (like Claude Code) to scaffold or restyle a UI to match a well-known brand's look — instead of hand-describing a design system, you can drop the matching `DESIGN.md` into the project context. It's also a good model/pattern to follow for writing your own project-specific `DESIGN.md` to keep agent-generated UI consistent.
