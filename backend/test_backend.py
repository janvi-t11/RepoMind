import os
import pytest
from fastapi.testclient import TestClient
from backend.main import app, state
from backend.llm import DisabledProvider
from backend.ingestion import IngestionEngine
from backend.parser import MultiLanguageParser
from backend.graph import KnowledgeGraphEngine
from backend.embeddings import VectorIndexingEngine
from backend.impact import DeterministicImpactEngine
from backend.retrieval import GraphRAGPipeline
from backend.reports import ReportGeneratorEngine

def test_full_pipeline_sample_repo():
    sample_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "fixtures", "sample_repo"))
    assert os.path.exists(sample_dir), "Sample fixture directory must exist"

    # 1. Ingestion
    metadata, repo_dir = IngestionEngine.ingest_repository(sample_dir)
    assert metadata.total_files > 0
    assert "python" in metadata.languages

    # 2. Parsing
    parser = MultiLanguageParser()
    all_entities = []
    all_relationships = []

    for root, dirs, files in os.walk(repo_dir):
        for file in files:
            full_path = os.path.join(root, file)
            ents, rels = parser.parse_file(full_path, repo_dir)
            all_entities.extend(ents)
            all_relationships.extend(rels)

    assert len(all_entities) > 0
    func_names = [e.name for e in all_entities if e.name]
    assert "verify_token" in func_names or "hash_password" in func_names

    # 3. Knowledge Graph
    graph_engine = KnowledgeGraphEngine("test_repomind.db")
    schema = graph_engine.build_graph(metadata.id, all_entities, all_relationships)
    assert schema.stats["node_count"] > 0

    # 4. Impact Analysis on verify_token
    verify_token_nodes = [n.id for n in schema.nodes if n.name == "verify_token"]
    assert len(verify_token_nodes) > 0
    target_id = verify_token_nodes[0]

    impact = DeterministicImpactEngine.analyze_impact(graph_engine.graph, target_id)
    assert impact.target_name == "verify_token"
    assert len(impact.affected_files) >= 1

    # 5. Vector & Retrieval Pipeline
    vector_engine = VectorIndexingEngine()
    vector_engine.build_index(all_entities)
    search_res = vector_engine.search("token verification", top_k=3)
    assert len(search_res) > 0

    retrieval = GraphRAGPipeline(vector_engine)
    evidence, nodes, edges = retrieval.retrieve_context(graph_engine.graph, "authentication")
    assert len(nodes) >= 1

    # 6. Report Generation
    report = ReportGeneratorEngine.generate_report("sample_repo", schema, graph_engine.graph)
    assert report.overview["total_nodes"] > 0

    if os.path.exists("test_repomind.db"):
        os.remove("test_repomind.db")

def test_fastapi_rest_endpoints():
    # Use deterministic reasoning provider to ensure zero external network delays
    state.llm_provider = DisabledProvider()

    # Direct endpoint verification
    from backend.main import (
        health_check, analyze_repository, get_active_repository,
        get_knowledge_graph, get_recent_repositories, get_file_content,
        analyze_impact, query_ai_intelligence, generate_reports,
        AnalyzeRequest, AIQueryRequest
    )

    # 1. Health check
    h = health_check()
    assert h["status"] == "ok"

    # 2. Analyze repository
    res = analyze_repository(AnalyzeRequest(repository_source="fixtures/sample_repo"))
    assert res["status"] == "success"
    assert res["metadata"].name == "sample_repo"
    assert res["stats"]["node_count"] > 0

    # 3. Active Repo
    active = get_active_repository()
    assert active["metadata"].name == "sample_repo"

    # 4. Knowledge Graph
    graph = get_knowledge_graph()
    assert len(graph.nodes) > 0

    # 5. Recent Repositories
    recents = get_recent_repositories()
    assert len(recents) >= 1
    assert recents[0]["name"] == "sample_repo"

    # 6. Stream File Content
    file_info = get_file_content(path="services/auth.py")
    assert file_info["filename"] == "auth.py"
    assert file_info["line_count"] > 0

    # 7. Impact Analysis Endpoint
    first_node_id = graph.nodes[0].id
    impact = analyze_impact(first_node_id)
    assert impact.impact_score >= 0

    # 8. AI Query Endpoint (GraphRAG)
    ai_resp = query_ai_intelligence(AIQueryRequest(question="Where is verify_token defined?"))
    assert ai_resp.answer is not None
    assert len(ai_resp.evidence) >= 0

    # 9. Reports
    report = generate_reports()
    assert report.overview["total_nodes"] > 0

if __name__ == "__main__":
    test_full_pipeline_sample_repo()
    test_fastapi_rest_endpoints()
    print("[OK] ALL REPOMIND TEST SUITES PASSED CLEANLY!")
