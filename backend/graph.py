import sqlite3
import json
import os
import networkx as nx
from typing import List, Dict, Any, Tuple, Optional
from backend.models import (
    CodeEntity, GraphNode, GraphEdge, RelationshipType, EntityType,
    LocationEvidence, KnowledgeGraphSchema
)

class KnowledgeGraphEngine:
    """NetworkX Graph Construction & SQLite Evidence Persistence Engine."""

    def __init__(self, db_path: str = "repomind.db"):
        self.db_path = db_path
        self.graph = nx.DiGraph()
        self._init_db()

    def _init_db(self):
        """Initialize SQLite database for persistence."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS nodes (
                id TEXT PRIMARY KEY,
                node_type TEXT,
                name TEXT,
                file_path TEXT,
                line_start INTEGER,
                line_end INTEGER,
                language TEXT,
                metadata TEXT
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS edges (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source TEXT,
                target TEXT,
                relationship_type TEXT,
                file_path TEXT,
                line_start INTEGER,
                line_end INTEGER,
                code_snippet TEXT,
                metadata TEXT
            )
        """)
        conn.commit()
        conn.close()

    def build_graph(self, repo_id: str, entities: List[CodeEntity], 
                    relationships: List[Tuple[str, str, RelationshipType, LocationEvidence]]) -> KnowledgeGraphSchema:
        """Constructs NetworkX directed graph and links references."""
        self.graph.clear()
        
        # 1. Add all entities as Nodes
        name_to_node_ids: Dict[str, List[str]] = {}
        for entity in entities:
            node = GraphNode(
                id=entity.id,
                node_type=entity.entity_type,
                name=entity.name,
                file_path=entity.file_path,
                line_start=entity.line_start,
                line_end=entity.line_end,
                language=entity.language,
                metadata=entity.metadata
            )
            self.graph.add_node(entity.id, data=node.model_dump())
            
            if entity.name not in name_to_node_ids:
                name_to_node_ids[entity.name] = []
            name_to_node_ids[entity.name].append(entity.id)

        # 2. Add Edges & Resolve Call Targets
        resolved_edges: List[GraphEdge] = []

        for src, tgt, rel, ev in relationships:
            actual_target = tgt
            if tgt.startswith("call_target:"):
                target_func_name = tgt.replace("call_target:", "")
                matches = name_to_node_ids.get(target_func_name, [])
                if matches:
                    actual_target = matches[0]  # Link call target to target node ID
                else:
                    continue  # External library or unparsed target

            if self.graph.has_node(src) and self.graph.has_node(actual_target):
                edge = GraphEdge(
                    source=src,
                    target=actual_target,
                    relationship_type=rel,
                    evidence=ev
                )
                self.graph.add_edge(src, actual_target, relationship=rel.value, evidence=ev.model_dump())
                resolved_edges.append(edge)

        self.persist_to_sqlite()

        nodes_list = [GraphNode(**self.graph.nodes[n]["data"]) for n in self.graph.nodes]
        stats = {
            "node_count": self.graph.number_of_nodes(),
            "edge_count": self.graph.number_of_edges(),
            "file_count": len([n for n in nodes_list if n.node_type == EntityType.FILE]),
            "function_count": len([n for n in nodes_list if n.node_type in [EntityType.FUNCTION, EntityType.METHOD]]),
            "class_count": len([n for n in nodes_list if n.node_type == EntityType.CLASS]),
            "test_count": len([n for n in nodes_list if n.node_type == EntityType.TEST])
        }

        return KnowledgeGraphSchema(
            repository_id=repo_id,
            nodes=nodes_list,
            edges=resolved_edges,
            stats=stats
        )

    def get_subgraph(self, center_node_id: str, radius: int = 2) -> Dict[str, Any]:
        """Extract a centered subgraph for rendering focused UI views."""
        if not self.graph.has_node(center_node_id):
            return {"nodes": [], "edges": []}

        subgraph_nodes = set([center_node_id])
        current_layer = {center_node_id}

        for _ in range(radius):
            next_layer = set()
            for node in current_layer:
                for neighbor in list(self.graph.successors(node)) + list(self.graph.predecessors(node)):
                    # Bug 3 fix: only queue nodes we have not seen yet.
                    # The original code collected all neighbours into next_layer
                    # without filtering, so the second BFS pass re-traversed
                    # layer-1 nodes instead of advancing outward — radius > 1
                    # produced the same subgraph as radius == 1.
                    if neighbor not in subgraph_nodes:
                        next_layer.add(neighbor)
            subgraph_nodes.update(next_layer)
            current_layer = next_layer  # advance the frontier

        sub_g = self.graph.subgraph(subgraph_nodes)
        
        nodes = [self.graph.nodes[n]["data"] for n in sub_g.nodes if "data" in self.graph.nodes[n]]
        edges = []
        for u, v, data in sub_g.edges(data=True):
            edges.append({
                "source": u,
                "target": v,
                "relationship_type": data.get("relationship", "DEPENDS_ON"),
                "evidence": data.get("evidence", {})
            })

        return {"nodes": nodes, "edges": edges}

    def persist_to_sqlite(self):
        """Save graph structure to SQLite."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM nodes")
        cursor.execute("DELETE FROM edges")

        for n, data in self.graph.nodes(data=True):
            nd = data.get("data", {})
            cursor.execute(
                "INSERT INTO nodes VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (nd.get("id"), nd.get("node_type"), nd.get("name"), nd.get("file_path"),
                 nd.get("line_start"), nd.get("line_end"), nd.get("language"), json.dumps(nd.get("metadata", {})))
            )

        for u, v, data in self.graph.edges(data=True):
            ev = data.get("evidence", {})
            cursor.execute(
                "INSERT INTO edges (source, target, relationship_type, file_path, line_start, line_end, code_snippet) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (u, v, data.get("relationship"), ev.get("file_path"), ev.get("line_start"), ev.get("line_end"), ev.get("code_snippet"))
            )

        conn.commit()
        conn.close()
