import networkx as nx
from typing import List, Dict, Any, Set
from backend.models import ImpactAnalysis, GraphNode, LocationEvidence

class DeterministicImpactEngine:
    """Graph-based Deterministic Impact & Blast Radius Calculation Engine."""

    @staticmethod
    def analyze_impact(graph: nx.DiGraph, target_entity_id: str) -> ImpactAnalysis:
        """
        Calculates ripple effects and blast radius of modifying a target entity.
        Performs graph traversal without an LLM.
        """
        if not graph.has_node(target_entity_id):
            # Fallback: resolve prefix match (e.g. func:file:name without line number), file: prefix, or name match
            resolved_id = None
            if graph.has_node(f"file:{target_entity_id}"):
                resolved_id = f"file:{target_entity_id}"
            else:
                for nid, attrs in graph.nodes(data=True):
                    if nid.startswith(f"{target_entity_id}:"):
                        resolved_id = nid
                        break
                    node_data = attrs.get("data", {})
                    if node_data.get("name") == target_entity_id or node_data.get("file_path") == target_entity_id:
                        resolved_id = nid
                        break
            if resolved_id:
                target_entity_id = resolved_id
            else:
                return ImpactAnalysis(
                    target_entity_id=target_entity_id,
                    target_name=target_entity_id.split(":")[-1],
                    target_file="",
                    direct_callers=[],
                    indirect_callers=[],
                    dependent_modules=[],
                    affected_files=[],
                    related_tests=[],
                    impact_score=0.0,
                    traversal_path=[]
                )

        target_node_data = graph.nodes[target_entity_id].get("data", {})
        target_name = target_node_data.get("name", target_entity_id)
        target_file = target_node_data.get("file_path", "")

        direct_callers: List[GraphNode] = []
        indirect_callers: List[GraphNode] = []
        dependent_modules: Set[str] = set()
        affected_files: Set[str] = {target_file}
        related_tests: List[GraphNode] = []
        traversal_path: List[Dict[str, str]] = []

        visited_nodes: Set[str] = {target_entity_id}

        # Level 1: Direct In-Edges (Predecessors)
        direct_preds = list(graph.predecessors(target_entity_id))
        for pred in direct_preds:
            visited_nodes.add(pred)
            p_data = graph.nodes[pred].get("data", {})
            if p_data:
                node_obj = GraphNode(**p_data)
                edge_data = graph.get_edge_data(pred, target_entity_id) or {}
                rel = edge_data.get("relationship", "DEPENDS_ON")
                
                if node_obj.node_type == "TEST" or "test" in node_obj.name.lower():
                    related_tests.append(node_obj)
                else:
                    direct_callers.append(node_obj)

                affected_files.add(node_obj.file_path)
                traversal_path.append({
                    "from": pred,
                    "to": target_entity_id,
                    "relation": rel,
                    "reason": f"Directly {rel.lower()} {target_name}"
                })

        # Level 2+: Indirect Callers (BFS Traversal)
        queue = list(direct_preds)
        depth = 0
        max_depth = 3

        while queue and depth < max_depth:
            next_queue = []
            for node in queue:
                parents = list(graph.predecessors(node))
                for parent in parents:
                    if parent not in visited_nodes:
                        visited_nodes.add(parent)
                        p_data = graph.nodes[parent].get("data", {})
                        if p_data:
                            node_obj = GraphNode(**p_data)
                            if node_obj.node_type == "TEST" or "test" in node_obj.name.lower():
                                related_tests.append(node_obj)
                            else:
                                indirect_callers.append(node_obj)
                            
                            affected_files.add(node_obj.file_path)
                            next_queue.append(parent)
                            traversal_path.append({
                                "from": parent,
                                "to": node,
                                "relation": "INDIRECT_CALL",
                                "reason": f"Indirect dependency on {target_name} through {node}"
                            })
            queue = next_queue
            depth += 1

        # Dependent Modules (Files importing affected entities)
        for f in affected_files:
            if f and f != target_file:
                dependent_modules.add(f)

        # Calculate Impact Score formula
        impact_score = min(100.0, round(
            (len(direct_callers) * 15.0) +
            (len(indirect_callers) * 8.0) +
            (len(affected_files) * 10.0) +
            (len(related_tests) * 5.0), 1
        ))

        return ImpactAnalysis(
            target_entity_id=target_entity_id,
            target_name=target_name,
            target_file=target_file,
            direct_callers=direct_callers,
            indirect_callers=indirect_callers,
            dependent_modules=list(dependent_modules),
            affected_files=list(affected_files),
            related_tests=related_tests,
            impact_score=impact_score,
            traversal_path=traversal_path
        )
