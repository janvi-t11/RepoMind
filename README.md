# RepoMind 🧠

> **Deterministic Software Architecture Intelligence & GraphRAG Platform**  
> *Transform raw source code into an interactive Code Property Graph with verified blast-radius impact analysis and zero-hallucination architectural reasoning.*

---

## 🌟 Overview

Modern coding assistants feed raw source files directly into large language model context windows. While effective for localized code generation, this approach fails on repository-scale architecture: it suffers from context degradation (*"Lost in the Middle"*), produces non-deterministic hallucinations, and cannot reliably calculate the blast radius of structural changes.

**RepoMind** resolves this by pairing **compiler-grade AST parsing** and **NetworkX directed graph theory** with **GraphRAG**:

1. **Deterministic Code Property Graph (CPG):** Extracts exact definitions (classes, functions, methods) and directional relationships (`CALLS`, `IMPORTS`, `CONTAINS`, `TESTED_BY`).
2. **Blast Radius Calculation:** Uses Breadth-First-Search (BFS) traversal to calculate the exact impact surface of any code change with 100% verified evidence paths.
3. **GraphRAG Semantic Grounding:** Retrieves the precise 1-hop subgraph neighborhood corresponding to developer queries, eliminating hallucinations.
4. **Resilient Foundation Model Reasoning:** Cascades across ultra-fast Groq LPUs (`llama-3.3-70b-versatile`), local Ollama (`qwen2.5-coder`), and a deterministic graph evidence provider.
5. **Ultra-Lightweight Footprint:** Runs comfortably under **500MB RAM** on standard 8GB laptops without GPU requirements.

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+ (virtual environment at `venv\`)
- Node.js 18+ & pnpm (or npm)
- Groq API key (optional for cloud LPU inference; local Ollama & deterministic fallback available)

### Unified One-Click Launcher

#### In Windows Command Prompt / Explorer:
Double-click or run:
```cmd
run_dev.bat
```

#### In Windows PowerShell:
```powershell
.\run_dev.ps1
```

Both launchers automatically initialize the environment and start:
* **Frontend Web Application:** [http://localhost:3000](http://localhost:3000)
* **Backend REST API:** [http://127.0.0.1:8000](http://127.0.0.1:8000)
* **Interactive Swagger UI:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

## 🏗️ System Architecture

```
                    ┌────────────────────────┐
                    │  Source Code / Git URL │
                    └───────────┬────────────┘
                                │
                                ▼
                    ┌────────────────────────┐
                    │ Tree-sitter / AST      │
                    │ Multi-Language Parser  │
                    └───────────┬────────────┘
                                │
            ┌───────────────────┴───────────────────┐
            ▼                                       ▼
 ┌─────────────────────┐                 ┌─────────────────────┐
 │  NetworkX DiGraph   │                 │ 384-d FAISS Dense   │
 │ Code Property Graph │                 │ Vector Index Engine │
 └──────────┬──────────┘                 └──────────┬──────────┘
            │                                       │
            ├───────────────────────────────────────┤
            │         GraphRAG Context Engine       │
            │ (Hybrid Cosine Search + 1-Hop Subgraph)│
            └───────────────────┬───────────────────┘
                                │
                                ▼
            ┌───────────────────────────────────────┐
            │       AutoLLM Provider Cascade        │
            │  Groq Cloud LPU -> Ollama -> Fallback │
            └───────────────────┬───────────────────┘
                                │
                                ▼
            ┌───────────────────────────────────────┐
            │   RepoMind Interactive UI Suite       │
            │ Overview, Explorer, Graph, Impact, AI │
            └───────────────────────────────────────┘
```

---

## 🛠️ Key Capabilities & Route Map

| Page / Route | Primary Capability | Key Architectural Feature |
|---|---|---|
| **Overview** (`/overview`) | High-level system topology | In-degree centrality hotspot detection, commit pulse & health meters |
| **Repository** (`/repository`) | Ingestion engine | Local path, Git clone URL, preset demos with live pipeline stages |
| **Architecture** (`/architecture`) | System layers & components | Class, function, file distribution and layer observations |
| **Code Explorer** (`/code-explorer`) | In-context source reading | Real-time file streaming, line numbers, active symbol callers & callees |
| **Knowledge Graph** (`/knowledge-graph`)| Relational graph canvas | Multi-entity focus (Files, Functions, Classes), active evidence paths |
| **Impact Analysis** (`/impact-analysis`)| Deterministic change blast radius | BFS traversal, risk score (0–100), affected files & related tests |
| **AI Analysis** (`/ai-analysis`) | Evidence-grounded reasoning | Sub-second Groq LPU explanations strictly cited with line numbers |
| **History** (`/history`) | Git commit evolution | Commit stream, author records, and change diff tracing |
| **Reports** (`/reports`) | Executive health audit | Test-to-code ratios, structural complexity, and exportable reports |

---

## 📡 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service status & active LLM inference cascade provider |
| `POST` | `/api/repositories/analyze` | Ingests and parses codebase into graph & vector index |
| `GET` | `/api/repositories/active` | Active repository metadata and graph statistics |
| `GET` | `/api/repositories/recent` | History of analyzed repositories with 1-click switching |
| `GET` | `/api/repositories/graph` | Full Knowledge Graph schema (nodes, edges, stats) |
| `GET` | `/api/repositories/file?path={rel_path}` | Stream file content with path traversal protection |
| `GET` | `/api/repositories/impact/{entity_id}` | BFS blast radius calculation and affected call chain |
| `POST` | `/api/repositories/ai/query` | GraphRAG question answering grounded in code evidence |
| `GET` | `/api/repositories/reports` | Architectural health, complexity, and hotspot report |

---

## 🧪 Testing & Verification

Run the comprehensive end-to-end integration test suite:

```powershell
$env:PYTHONPATH="."
venv\Scripts\python -m pytest backend/test_backend.py -v
```

Run frontend TypeScript compilation & production build:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\vite.cmd build
```

---

## 🎓 Academic Defense & Viva Resources

For oral examination, viva defense, or project presentations, consult the detailed guide:
👉 **[VIVA_CHEATSHEET.md](VIVA_CHEATSHEET.md)**

Includes:
- 30-Second Elevator Pitch
- Mathematical Proofs (In-Degree Centrality & BFS Depth Decay)
- Top 10 Toughest Viva Examiner Questions & Model Answers
- 5-Minute Live Demonstration Script
- Hardware & Latency Benchmarks
