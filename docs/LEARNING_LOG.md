# RepoMind — Team Learning Log & Development Journal

> **Project Name:** RepoMind — Software Intelligence, Mapped  
> **Core Philosophy:** CODE → GRAPH → INTELLIGENCE  
> **Tagline:** *"Every edge is evidence."*  
> **Hardware Target:** 8 GB RAM Laptop (Zero heavy ML models, zero required GPU, 100% deterministic core)

---

## 📘 Executive Overview & Learning Strategy

RepoMind is a **real-world software intelligence platform** designed to ingest, parse, construct, and query knowledge graphs of complex software repositories.

As a student project, RepoMind is built around **mastery, transparency, and architectural rigor**. Every component is designed to be explainable and defensible during final-year project vivas and technical interviews.

---

## 🗓️ Master Implementation & Learning Plan

| Phase | Module / Topic | Core Technologies | Primary Objective |
|---|---|---|---|
| **01** | Architecture & Repo Ingestion | FastAPI, Pydantic, GitPython, SQLite | Ingest local/GitHub repos, extract file structures, ignore noise |
| **02** | Multi-Language AST Parsing | Tree-sitter, Python AST | Extract AST entities (functions, classes, imports) and relations |
| **03** | Knowledge Graph Construction | NetworkX, SQLite | Build directional graph `G(V, E)` with line-level evidence |
| **04** | REST APIs & Backend Services | FastAPI, Uvicorn, JSON | Expose graph traversal, entity, and ingestion endpoints |
| **05** | Visual Knowledge Graph Canvas | React Flow / Cytoscape, Canvas API | Interactive subgraph rendering with node/edge filtering |
| **06** | IDE-Style Synchronized Explorer | Monaco Editor, React | 3-pane synced code viewer, graph inspector, and detail rail |
| **07** | Vector Embeddings & Indexing | `all-MiniLM-L6-v2`, FAISS | Compute 384-d semantic code embeddings on CPU under 500MB RAM |
| **08** | GraphRAG Retrieval Pipeline | Hybrid Search (FAISS + NetworkX) | Combine vector similarity + graph traversal for exact evidence |
| **09** | Deterministic Impact Analysis | BFS/DFS Blast Radius, Graph Algorithms | Calculate component change ripple effects without LLM hallucination |
| **10** | LLM Adapter Layer & Fallback | Ollama REST API, Adapter Pattern | Optional local LLM reasoning layer with deterministic fallback |
| **11** | Git History & Entity Tracing | GitPython, Graph Mapper | Trace commits to graph entities and historical risk areas |
| **12** | Evidence-Backed Report Engine | Python Markdown Generator | Auto-generate architecture & dependency reports backed by evidence |
| **13** | UI Polish & Muted Mauve Aesthetics | Tailwind CSS, Framer Motion | Implement Signal Violet / Muted Mauve research-grade visual design |
| **14** | Automated Testing & Viva Defense | PyTest, Vitest, Benchmark Scripts | End-to-end verification, performance profiling, and viva prep |

---

## 🎯 Viva Defense & Technical Q&A Cheat Sheet

### Q1: Why do we use a Knowledge Graph instead of feeding raw code directly into an LLM context window?
- **Answer:** Large codebases exceed LLM context limits and incur massive latency/cost. More importantly, LLMs hallucinate syntax relationships. A structural Knowledge Graph `G(V, E)` provides **100% deterministic, evidence-backed call graphs**, allowing the LLM to act strictly as an explainer rather than a parser.

### Q2: How does RepoMind run efficiently on an 8 GB RAM laptop?
- **Answer:**
  1. We use **Tree-sitter** for fast, low-memory C-compiled AST parsing instead of heavyweight compiler frontends.
  2. We store the graph using **NetworkX** and **SQLite** with lazy subgraph querying rather than holding entire full-repository renders in RAM.
  3. We use `all-MiniLM-L6-v2` (only 80MB model size, 384 dimensions) for CPU-bound vector embeddings.
  4. FAISS indices are built incrementally on structured entity chunks (functions/classes) rather than raw text blobs.

---

## 📜 Phase Log & Implementation Records

### Phase 1: Project Architecture & Ingestion Setup
- **Implemented:** Ingestion scanner, Git repository reader, ignore filters, project metadata generator.
- **Key Concepts Learned:** AST vs Regex parsing, Graph Theory for Software Architecture, Ingestion pipelines.
- **Checkpoints Verified:** Repository file tree correctly extracted while skipping `node_modules`, `.git`, `__pycache__`, etc.
