# OmniRoute

https://github.com/diegosouzapw/OmniRoute

## Summary

OmniRoute is a free, MIT-licensed AI gateway written in TypeScript/Node.js that exposes a single local endpoint for accessing 352 AI providers and 1200+ models (Claude, GPT, Gemini, Kimi, GLM, DeepSeek, MiniMax, and others). It aims to solve provider fragmentation — the pain of juggling many API keys, dashboards, and rate limits — by unifying them behind one interface with automatic fallback, cost-aware routing, and built-in prompt compression. It integrates directly with coding tools like Claude Code, Cursor, Cline, Codex, OpenCode, and Copilot via MCP. The project ships as a Docker image, Electron desktop app, PWA, and Termux build for Android. As of this check it has roughly 64,900 GitHub stars and 9,100 forks, with active development (630 open issues, 550+ contributors) and pushes as recent as today.

## Key Features

- Single endpoint for 352 AI providers / 1200+ models, including 150+ free-tier providers and 52 that require no credentials
- ~1.47B free tokens/month available across pooled free providers (deduplicated)
- 19 routing strategies (priority, round-robin, cost-optimized, cache-optimized, fusion, pipeline, quota-share, etc.)
- 4-tier automatic fallback: Subscription → API Key → Cheap → Free
- 3-layer resilience: circuit breakers, connection cooldown, per-model lockout
- Built-in prompt compression (12 composable engines, incl. LLMLingua-2 and RTK) claiming 15-95% token savings
- 110 built-in MCP tools and an A2A (agent-to-agent) protocol for multi-agent/fleet delegation ("OmniConductor")
- Zero-config "auto model" mode that works without any API keys on first run
- Local SQLite storage with optional Redis support; AES-256-GCM encryption for stored credentials; optional OIDC login
- Multiple deployment targets: Docker (multi-arch), Electron desktop app, PWA, Termux (Android)

## Why It's Relevant

Useful as a drop-in local proxy/gateway for anyone using multiple LLM providers with coding assistants (Claude Code, Cursor, Cline, etc.) — it can reduce API costs by exploiting free tiers, add resilience via automatic provider fallback, and cut token usage through built-in compression, all through one unified configuration point instead of per-tool provider setup.
