import os
import shutil
from fastapi import FastAPI, HTTPException, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel
from typing import Dict, Any, List, Optional

from backend.models import (
    RepositoryMetadata, KnowledgeGraphSchema, ImpactAnalysis,
    AIQueryRequest, AIQueryResponse, RepositoryReport, SearchResult
)
from backend.ingestion import IngestionEngine, IGNORE_DIRS, is_sensitive_file, should_ignore_file
from backend.parser import MultiLanguageParser
from backend.graph import KnowledgeGraphEngine
from backend.embeddings import VectorIndexingEngine
from backend.retrieval import GraphRAGPipeline
from backend.impact import DeterministicImpactEngine
from backend.llm import AutoLLMProvider, GroqProvider, OllamaProvider, DisabledProvider
from backend.history import GitHistoryEngine
from backend.reports import ReportGeneratorEngine
from backend import db

db.init_db()

app = FastAPI(
    title="RepoMind Software Intelligence API",
    description="Deterministic Knowledge Graph & GraphRAG Platform for Software Architecture Intelligence.",
    version="1.0.0"
)

# Enable CORS for Next.js / Vite React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-Memory Session Cache (Single-tenant laptop setup under 8GB RAM)
class AppState:
    def __init__(self):
        self.active_repo_metadata: Optional[RepositoryMetadata] = None
        self.active_repo_path: Optional[str] = None
        # Bug 6 fix: track temp dirs created by Git clones so we can clean them up
        self.temp_clone_dir: Optional[str] = None
        self.parser = MultiLanguageParser()
        self.graph_engine = KnowledgeGraphEngine()
        self.vector_engine = VectorIndexingEngine()
        self.retrieval_pipeline = GraphRAGPipeline(self.vector_engine)
        self.graph_schema: Optional[KnowledgeGraphSchema] = None
        self.llm_provider = AutoLLMProvider()
        self.recent_repositories: List[Dict[str, Any]] = db.get_recent_workspaces()

state = AppState()

def _restore_last_workspace():
    """Restore the most recent active local workspace on server startup if it still exists."""
    active_ws = db.get_active_workspace()
    if active_ws:
        local_path = active_ws.get("path")
        if local_path and not str(local_path).startswith("http") and os.path.exists(local_path):
            try:
                analyze_repository(AnalyzeRequest(repository_source=local_path))
                return
            except Exception as e:
                print(f"[Startup] Could not restore workspace '{local_path}': {e}")

    # Fallback: preload bundled sample_repo once on startup so initial UI requests succeed
    sample_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "fixtures", "sample_repo"))
    if os.path.exists(sample_path):
        try:
            analyze_repository(AnalyzeRequest(repository_source=sample_path))
        except Exception as e:
            print(f"[Startup] Could not preload sample_repo: {e}")

class AnalyzeRequest(BaseModel):
    repository_source: str  # Path or GitHub URL

@app.get("/api/health")
def health_check():
    return {"status": "ok", "system": "RepoMind Software Intelligence Platform", "llm": state.llm_provider.check_status()}

@app.get("/api/repositories/file")
def get_file_content(path: str = Query(...)):
    """Fetch file content line-by-line for the code explorer."""
    if not state.active_repo_path:
        raise HTTPException(status_code=503, detail="No repository loaded. POST /api/repositories/analyze first.")

    safe_base = os.path.abspath(state.active_repo_path)
    clean_path = path.replace("\\", "/").lstrip("/")
    target_path = os.path.abspath(os.path.join(safe_base, clean_path))

    # Bug 4 fix: use os.sep boundary so "/repos/myrepo_evil" doesn't pass a
    # startswith("/repos/myrepo") check. The trailing sep ensures we match a
    # real directory prefix, not just a common string prefix.
    if target_path != safe_base and not target_path.startswith(safe_base + os.sep):
        raise HTTPException(status_code=403, detail="Access denied.")

    if not os.path.exists(target_path) or not os.path.isfile(target_path):
        raise HTTPException(status_code=404, detail=f"File not found: {path}")

    if is_sensitive_file(target_path):
        raise HTTPException(status_code=403, detail="Access to sensitive files is restricted.")

    try:
        with open(target_path, "r", encoding="utf-8", errors="ignore") as f:
            lines = f.readlines()
        return {
            "path": clean_path,
            "filename": os.path.basename(target_path),
            "line_count": len(lines),
            "lines": [line.rstrip("\r\n") for line in lines]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/repositories/analyze")
def analyze_repository(req: AnalyzeRequest):
    """Full Analysis Pipeline: Ingest -> Parse -> Graph -> Index."""
    try:
        # Bug 6 fix: clean up the previous Git clone temp directory before
        # creating a new one. This prevents unbounded disk usage when users
        # analyze multiple remote URLs in the same session.
        if state.temp_clone_dir and os.path.exists(state.temp_clone_dir):
            shutil.rmtree(state.temp_clone_dir, ignore_errors=True)
            state.temp_clone_dir = None

        # Step 1: Ingest
        metadata, repo_dir = IngestionEngine.ingest_repository(req.repository_source)
        state.active_repo_metadata = metadata
        state.active_repo_path = repo_dir

        # Track the temp dir if this was a Git clone (starts with repomind_git_)
        if os.path.basename(repo_dir).startswith("repomind_git_") or \
           "Temp" in repo_dir or "/tmp/" in repo_dir.replace("\\", "/"):
            state.temp_clone_dir = repo_dir

        # Step 2: AST Parse
        all_entities = []
        all_relationships = []

        for root, dirs, files in os.walk(repo_dir):
            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]
            for file in files:
                full_path = os.path.join(root, file)
                if should_ignore_file(full_path):
                    continue
                ents, rels = state.parser.parse_file(full_path, repo_dir)
                all_entities.extend(ents)
                all_relationships.extend(rels)

        # Step 3: Build Knowledge Graph
        schema = state.graph_engine.build_graph(metadata.id, all_entities, all_relationships)
        state.graph_schema = schema

        # Step 4: Index Embeddings (CPU-friendly)
        state.vector_engine.build_index(all_entities)

        metadata.analysis_status = "COMPLETED"
        repo_entry = {
            "id": metadata.id,
            "name": metadata.name,
            "owner": metadata.owner,
            "path": repo_dir,
            "languages": metadata.languages,
            "total_files": metadata.total_files,
            "total_lines": metadata.total_lines,
            "stats": schema.stats
        }
        db.save_workspace(
            repo_entry,
            url=metadata.url,
            branch=metadata.branch,
            active=True,
        )
        state.recent_repositories = db.get_recent_workspaces()

        return {"status": "success", "metadata": metadata, "stats": schema.stats}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/repositories/recent")
def get_recent_repositories():
    return state.recent_repositories

@app.get("/api/repositories/active")
def get_active_repository():
    # Bug 1 fix: previously this auto-called analyze_repository(".") when no
    # repo was loaded. If that ingestion failed, state.active_repo_metadata
    # remained None and every subsequent request would re-trigger the same
    # failing call — an infinite retry storm. Now we return a clear 503 and
    # let the client decide when to submit a POST /analyze request.
    if not state.active_repo_metadata:
        raise HTTPException(
            status_code=503,
            detail="No repository loaded. POST /api/repositories/analyze first."
        )

    return {
        "metadata": state.active_repo_metadata,
        "graph_stats": state.graph_schema.stats if state.graph_schema else {}
    }

@app.get("/api/repositories/graph")
def get_knowledge_graph():
    # Bug 1 fix: guard directly against state instead of delegating to
    # get_active_repository(), which would trigger the old infinite-retry loop.
    if not state.graph_schema:
        raise HTTPException(
            status_code=503,
            detail="No graph available. POST /api/repositories/analyze first."
        )
    return state.graph_schema

@app.get("/api/repositories/subgraph")
def get_subgraph(node_id: str, radius: int = 2):
    if not state.graph_engine:
        raise HTTPException(status_code=400, detail="No graph loaded.")
    return state.graph_engine.get_subgraph(node_id, radius)

@app.get("/api/repositories/search")
def search_code(query: str, top_k: int = 5):
    # Cap top_k to prevent a caller from requesting thousands of results
    top_k = min(top_k, 50)
    return state.vector_engine.search(query, top_k=top_k)

@app.get("/api/repositories/impact/{entity_id:path}")
def analyze_impact(entity_id: str):
    if not state.graph_engine:
        raise HTTPException(status_code=400, detail="No graph loaded.")
    return DeterministicImpactEngine.analyze_impact(state.graph_engine.graph, entity_id)

@app.get("/api/repositories/history")
def get_git_history(limit: int = 20):
    repo_dir = state.active_repo_path or "."
    return GitHistoryEngine.get_commit_history(repo_dir, limit)

@app.post("/api/repositories/ai/query")
def query_ai_intelligence(req: AIQueryRequest):
    # Bug 1 fix: state.graph_engine is always initialised (never None).
    # The real guard is whether a repo has been analysed and a graph built.
    if not state.graph_schema:
        raise HTTPException(
            status_code=503,
            detail="No repository analysed yet. POST /api/repositories/analyze first."
        )

    # GraphRAG Retrieval
    evidence, nodes, edges = state.retrieval_pipeline.retrieve_context(state.graph_engine.graph, req.question)

    # LLM Reasoning or Fallback
    result = state.llm_provider.generate_explanation(req.question, evidence, nodes, edges)

    # Persist Q&A interaction in SQLite
    repo_id = state.active_repo_metadata.id if state.active_repo_metadata else req.repository_id
    payload = result.model_dump() if hasattr(result, "model_dump") else dict(result)
    db.save_ai_interaction(repo_id, req.question, payload)

    return result

@app.get("/api/repositories/ai/history")
def get_ai_history(limit: int = 30):
    repo_id = state.active_repo_metadata.id if state.active_repo_metadata else None
    return db.get_ai_history(repo_id, limit=min(limit, 100))

@app.get("/api/repositories/reports")
def generate_reports():
    # Bug 1 fix: guard directly against state; do not delegate to
    # get_active_repository() which previously caused infinite recursion.
    if not state.graph_schema or not state.active_repo_metadata:
        raise HTTPException(
            status_code=503,
            detail="No repository analysed yet. POST /api/repositories/analyze first."
        )

    return ReportGeneratorEngine.generate_report(
        state.active_repo_metadata.id,
        state.graph_schema,
        state.graph_engine.graph
    )

@app.get("/api/settings/llm")
def get_llm_settings():
    return state.llm_provider.check_status()

@app.get("/api/settings/workspace")
def get_workspace_settings():
    return db.get_settings()

@app.post("/api/settings/workspace")
def update_workspace_settings(updates: Dict[str, Any]):
    return db.save_settings(updates)

_restore_last_workspace()
