# SentryGuard AI — Agent Architecture Rules

## 1. Graph-First Inspection

Before modifying or creating any existing agent, orchestrator, core module, service, or validator:

1. Identify the relevant symbol/class/function.
2. Query the code graph first using the existing graph tool:
   ```bash
   python .antigravity/tools/code_graph.py <SymbolOrClassName>