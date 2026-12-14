# Graphify — setup

https://github.com/Graphify-Labs/graphify

Turns a codebase (code, docs, SQL, configs, PDFs) into a queryable knowledge
graph via local tree-sitter AST parsing — no API calls or vector store
needed for extraction. Gives natural-language path tracing and relationship
explanation instead of grep/semantic search.

## Install (run in the target project)

Published on PyPI as `graphifyy`:

```
pip install graphifyy
```

Or run via Docker (check repo for current image name/compose file). Once
installed it exposes a `/graphify` skill usable from Claude Code, Cursor,
Codex, and Gemini CLI, and can also run as an MCP stdio/HTTP server if the
agent should query the graph directly rather than through the skill.

Optional: add the repo's git post-commit hook so the graph stays current
automatically as the codebase changes.

## When to use

Large or unfamiliar codebases where an agent needs structural understanding
(what calls what, which tables a query touches) rather than fuzzy semantic
search. Not design-related — pull this in for navigation/refactoring tasks,
independent of the design skills above.
