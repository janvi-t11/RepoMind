# RepoMind — System Architecture & Design Specification

> **System Name:** RepoMind — Software Intelligence Platform  
> **Target Environment:** Windows / macOS / Linux (8 GB RAM Minimum)  
> **Core Pipeline:** CODE → INGESTION → AST PARSING → KNOWLEDGE GRAPH → VECTOR INDEX → GraphRAG → INTELLIGENCE

---

## 🏗️ 1. High-Level System Architecture

```
                               ┌────────────────────────────────────────┐
                               │           User Interface               │
                               │  Next.js/React + Tailwind + Cytoscape │
                               └───────────────────┬────────────────────┘
                                                   │ HTTP / REST APIs
                                                   ▼
                               ┌────────────────────────────────────────┐
                               │         FastAPI Engine (Python)        │
                               └──────┬────────────┬─────────────┬──────┘
                                      │            │             │
              ┌───────────────────────┘            │             └────────────────────────┐
              ▼                                    ▼                                      ▼
┌───────────────────────────┐        ┌───────────────────────────┐          ┌───────────────────────────┐
│ Ingestion & AST Parsing   │        │ Knowledge Graph Engine    │          │ Vector & Retrieval Engine │
│  - Tree-sitter Parsers    │───────►│  - NetworkX Graph G(V, E) │─────────►│  - all-MiniLM-L6-v2       │
│  - Entity Extractor       │        │  - SQLite Evidence DB     │          │  - FAISS Vector Index     │
└───────────────────────────┘        └─────────────┬─────────────┘          └─────────────┬─────────────┘
                                                   │                                      │
                                                   └──────────────────────┬───────────────┘
                                                                          │ GraphRAG Evidence Context
                                                                          ▼
                                                            ┌───────────────────────────┐
                                                            │   LLM Reasoning Adapter   │
                                                            │ - Local Ollama            │
                                                            │ - OpenAI / External API   │
                                                            │ - Disabled Fallback       │
                                                            └───────────────────────────┘
```

---

## 📊 2. Graph Data Model & Edge Evidence Schema

Every entity in the parsed repository becomes a **Graph Node**, and every structural interaction becomes a directional **Graph Edge**.

### Node Schema (`GraphNode`)
```json
{
  "id": "py:auth_service:verify_token",
  "type": "FUNCTION",
  "name": "verify_token",
  "file_path": "services/auth_service.py",
  "line_start": 42,
  "line_end": 68,
  "language": "python",
  "metadata": {
    "async": true,
    "params": ["token", "secret_key"],
    "return_type": "Dict[str, Any]"
  }
}
```

### Edge Schema (`GraphEdge`)
```json
{
  "source": "py:api_router:login_handler",
  "target": "py:auth_service:verify_token",
  "relationship": "CALLS",
  "evidence": {
    "file_path": "routers/api_router.py",
    "line": 105,
    "code_snippet": "user_payload = await verify_token(raw_token, SECRET)"
  }
}
```

---

## ⚡ 3. GraphRAG & Blast Radius Traversal Pipeline

1. **User Query**: *"What breaks if `verify_token` signature changes?"*
2. **Deterministic Graph Search**: Find node `py:auth_service:verify_token`.
3. **BFS/DFS Traversal**:
   - Level 1: Direct callers (`login_handler`, `refresh_token_handler`).
   - Level 2: Dependent modules (`api_router.py`, `middleware/auth.py`).
   - Level 3: Associated test cases (`tests/test_auth.py::test_verify_token`).
4. **Evidence Collection**: Gather precise file paths, line numbers, and call snippets.
5. **LLM Synthesis (Optional)**: If Ollama is online, feed the retrieved evidence to format a human-readable mitigation report. If Ollama is offline, return the deterministic graph breakdown.
