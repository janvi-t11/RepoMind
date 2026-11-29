import datetime
import networkx as nx
from typing import Dict, Any, List
from backend.models import RepositoryReport, KnowledgeGraphSchema

class ReportGeneratorEngine:
    """Deterministic Software Intelligence Report Generator Engine."""

    @staticmethod
    def generate_report(repo_id: str, graph_schema: KnowledgeGraphSchema, graph: nx.DiGraph) -> RepositoryReport:
        """Generates evidence-backed architecture, dependency, and health reports."""
        stats = graph_schema.stats
        
        # Calculate Central Hotspots (Highest In-Degree / Most Called Components)
        degree_dict = dict(graph.in_degree())
        top_hotspots = sorted(degree_dict.items(), key=lambda x: x[1], reverse=True)[:5]
        
        hotspot_list = []
        for node_id, degree in top_hotspots:
            if graph.has_node(node_id):
                nd = graph.nodes[node_id].get("data", {})
                hotspot_list.append({
                    "entity_id": node_id,
                    "name": nd.get("name", node_id),
                    "file_path": nd.get("file_path", ""),
                    "in_degree_callers": degree
                })

        arch_summary = (
            f"Repository '{repo_id}' comprises {stats.get('file_count', 0)} files containing "
            f"{stats.get('function_count', 0)} functions/methods and {stats.get('class_count', 0)} classes. "
            f"Discovered {stats.get('edge_count', 0)} directional structural relationships."
        )

        return RepositoryReport(
            repository_id=repo_id,
            generated_at=datetime.datetime.now(datetime.timezone.utc).isoformat(),
            overview={
                "total_nodes": stats.get("node_count", 0),
                "total_edges": stats.get("edge_count", 0),
                "total_files": stats.get("file_count", 0),
                "total_functions": stats.get("function_count", 0),
                "total_classes": stats.get("class_count", 0),
                "total_tests": stats.get("test_count", 0)
            },
            architecture_summary=arch_summary,
            dependency_analysis={
                "import_edges": len([e for e in graph_schema.edges if e.relationship_type == "IMPORTS"]),
                "call_edges": len([e for e in graph_schema.edges if e.relationship_type == "CALLS"]),
                "containment_edges": len([e for e in graph_schema.edges if e.relationship_type == "CONTAINS"])
            },
            impact_hotspots=hotspot_list,
            health_metrics={
                "test_to_code_ratio": round(stats.get("test_count", 0) / max(1, stats.get("function_count", 1)), 2),
                "avg_complexity_per_file": round(stats.get("node_count", 0) / max(1, stats.get("file_count", 1)), 1),
                "isolated_components": len([n for n, d in graph.degree() if d == 0])
            }
        )
