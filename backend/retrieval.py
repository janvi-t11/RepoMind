import networkx as nx
from typing import List, Dict, Any, Tuple
from backend.models import LocationEvidence, GraphNode, GraphEdge, RelationshipType
from backend.embeddings import VectorIndexingEngine

class GraphRAGPipeline:
    """GraphRAG Hybrid Semantic Vector Search + Graph Traversal Retrieval Pipeline."""

    def __init__(self, vector_engine: VectorIndexingEngine):
        self.vector_engine = vector_engine

    def retrieve_context(self, graph: nx.DiGraph, query: str, top_k: int = 5) -> Tuple[List[LocationEvidence], List[GraphNode], List[GraphEdge]]:
        """
        1. Semantic Search -> Vector index retrieves relevant entities.
        2. Graph Lookup -> Finds exact graph nodes for retrieved entities.
        3. Graph Traversal -> Expands 1-hop callers, dependencies, and tests.
        4. Evidence Assembly -> Collects exact code snippets and line numbers.
        """
        search_results = self.vector_engine.search(query, top_k=top_k)

        matched_node_ids = set()
        for res in search_results:
            matched_node_ids.add(res.entity_id)

        # If vector search didn't match, fallback to keyword matching node names
        if not matched_node_ids:
            import re
            query_tokens = [t for t in re.findall(r'[a-zA-Z0-9]+', query.lower()) if len(t) >= 3]
            for node, data in graph.nodes(data=True):
                n_data = data.get("data", {})
                name_str = f"{n_data.get('name', '')} {n_data.get('file_path', '')}".lower()
                if any(t in name_str or any(tok in t for tok in name_str.split() if len(tok) >= 3) for t in query_tokens):
                    matched_node_ids.add(node)

        # Fallback to top graph nodes if query didn't match any specific token
        if not matched_node_ids and len(graph.nodes) > 0:
            matched_node_ids.update(list(graph.nodes)[:min(5, len(graph.nodes))])

        # Graph Traversal (Expand neighbors)
        expanded_nodes = set(matched_node_ids)
        for node_id in matched_node_ids:
            if graph.has_node(node_id):
                expanded_nodes.update(graph.successors(node_id))
                expanded_nodes.update(graph.predecessors(node_id))

        retrieved_nodes: List[GraphNode] = []
        retrieved_edges: List[GraphEdge] = []
        evidence_list: List[LocationEvidence] = []

        sub_g = graph.subgraph(expanded_nodes)

        for n in sub_g.nodes:
            nd = graph.nodes[n].get("data", {})
            if nd:
                node_obj = GraphNode(**nd)
                retrieved_nodes.append(node_obj)
                evidence_list.append(LocationEvidence(
                    file_path=node_obj.file_path,
                    line_start=node_obj.line_start,
                    line_end=node_obj.line_end,
                    code_snippet=f"{node_obj.node_type.value} {node_obj.name}"
                ))

        for u, v, data in sub_g.edges(data=True):
            ev_dict = data.get("evidence", {})
            if ev_dict:
                ev_obj = LocationEvidence(**ev_dict)
                retrieved_edges.append(GraphEdge(
                    source=u,
                    target=v,
                    relationship_type=data.get("relationship", RelationshipType.DEPENDS_ON),
                    evidence=ev_obj
                ))
                evidence_list.append(ev_obj)

        return evidence_list, retrieved_nodes, retrieved_edges
