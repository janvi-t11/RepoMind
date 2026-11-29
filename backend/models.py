from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from enum import Enum

class EntityType(str, Enum):
    REPOSITORY = "REPOSITORY"
    DIRECTORY = "DIRECTORY"
    FILE = "FILE"
    MODULE = "MODULE"
    CLASS = "CLASS"
    FUNCTION = "FUNCTION"
    METHOD = "METHOD"
    VARIABLE = "VARIABLE"
    IMPORT = "IMPORT"
    EXPORT = "EXPORT"
    INTERFACE = "INTERFACE"
    COMPONENT = "COMPONENT"
    TEST = "TEST"

class RelationshipType(str, Enum):
    CONTAINS = "CONTAINS"
    IMPORTS = "IMPORTS"
    EXPORTS = "EXPORTS"
    CALLS = "CALLS"
    EXTENDS = "EXTENDS"
    IMPLEMENTS = "IMPLEMENTS"
    USES = "USES"
    REFERENCES = "REFERENCES"
    TESTS = "TESTS"
    DEPENDS_ON = "DEPENDS_ON"

class LocationEvidence(BaseModel):
    file_path: str
    line_start: int
    line_end: int
    code_snippet: Optional[str] = None

class CodeEntity(BaseModel):
    id: str
    entity_type: EntityType
    name: str
    file_path: str
    line_start: int
    line_end: int
    language: str
    signature: Optional[str] = None
    docstring: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)

class GraphNode(BaseModel):
    id: str
    node_type: EntityType
    name: str
    file_path: str
    line_start: int
    line_end: int
    language: str
    metadata: Dict[str, Any] = Field(default_factory=dict)

class GraphEdge(BaseModel):
    source: str
    target: str
    relationship_type: RelationshipType
    metadata: Dict[str, Any] = Field(default_factory=dict)
    evidence: LocationEvidence

class KnowledgeGraphSchema(BaseModel):
    repository_id: str
    nodes: List[GraphNode]
    edges: List[GraphEdge]
    stats: Dict[str, int] = Field(default_factory=dict)

class RepositoryMetadata(BaseModel):
    id: str
    name: str
    owner: Optional[str] = "local"
    url: Optional[str] = None
    branch: Optional[str] = "main"
    commit_hash: Optional[str] = "head"
    languages: List[str] = Field(default_factory=list)
    total_files: int = 0
    total_lines: int = 0
    file_tree: Dict[str, Any] = Field(default_factory=dict)
    analysis_status: str = "PENDING"  # PENDING, PROCESSING, COMPLETED, FAILED

class CodeChunk(BaseModel):
    id: str
    entity_id: str
    file_path: str
    content: str
    line_start: int
    line_end: int

class SearchResult(BaseModel):
    entity_id: str
    name: str
    entity_type: EntityType
    file_path: str
    line_start: int
    score: float
    snippet: str

class ImpactAnalysis(BaseModel):
    target_entity_id: str
    target_name: str
    target_file: str
    direct_callers: List[GraphNode]
    indirect_callers: List[GraphNode]
    dependent_modules: List[str]
    affected_files: List[str]
    related_tests: List[GraphNode]
    impact_score: float
    traversal_path: List[Dict[str, str]]

class AIQueryRequest(BaseModel):
    question: str
    repository_id: str = "active"

class AIQueryResponse(BaseModel):
    answer: str
    evidence: List[LocationEvidence]
    related_entities: List[GraphNode]
    relationships: List[GraphEdge]
    source_files: List[str]
    llm_available: bool = False
    provider: str = "disabled"

class RepositoryReport(BaseModel):
    repository_id: str
    generated_at: str
    overview: Dict[str, Any]
    architecture_summary: str
    dependency_analysis: Dict[str, Any]
    impact_hotspots: List[Dict[str, Any]]
    health_metrics: Dict[str, Any]
