# Graphify

https://github.com/Graphify-Labs/graphify

Graphify turns a codebase — including its docs, SQL schemas, configs, and PDFs — into a queryable knowledge graph instead of a pile of files to grep through. It ships as a `/graphify` skill for AI coding assistants (Claude Code, Cursor, Codex, Gemini CLI), using local, deterministic AST parsing (via tree-sitter) so relationships between code entities are extracted without API calls or a vector store. The result is an interactive graph that can be queried in natural language, letting an AI assistant or developer trace paths, explain entities, and understand cross-file relationships directly rather than relying on semantic search. It's written in Python, is open source (Apache-2.0), and is actively developed (117k+ stars, 11k+ forks, pushed as recently as September 2026).

## Key features
- Local-first, deterministic AST parsing across ~37 language grammars (Python, TypeScript, Rust, Go, Java, C++, etc.) — no API calls needed for extraction
- "Every edge explained": confidence tags distinguish directly extracted relationships from inferred ones
- No vector store — graph-based retrieval instead of embedding/semantic search
- Community detection (Leiden algorithm) to auto-group related concepts/modules
- Natural-language query interface for path tracing and entity explanation
- Interactive HTML visualization with force-directed graph rendering
- Integrates with multiple LLM backends (Claude, Gemini, OpenAI, DeepSeek, Ollama, Bedrock)
- Exports to Neo4j/FalkorDB; runs via Docker or as an MCP stdio/HTTP server
- Git post-commit hooks to keep the graph updated automatically
- Distributed as a `/graphify` skill for Claude Code, Cursor, Codex, and Gemini CLI; also published on PyPI as `graphifyy`

## Relevance
Directly useful for this toolbox: it's a Claude Code skill/tool that gives an AI assistant structural, explainable understanding of a large codebase (which files/functions/tables relate to what) without relying on fuzzy semantic search — could speed up navigation and refactoring tasks on unfamiliar or large repos.
