/**
 * RepoMind Frontend API Client
 * Interacts with FastAPI backend endpoints (/api/*)
 */

export interface RepositoryMetadata {
  id: string;
  name: string;

  owner: string;
  url?: string;
  branch: string;
  languages: string[];
  total_files: number;
  total_lines: number;
  analysis_status: string;
}

export interface GraphNode {
  id: string;
  node_type: string;
  name: string;
  file_path: string;
  line_start: number;
  line_end: number;
  language: string;
  metadata?: Record<string, any>;
}

export interface GraphEdge {
  source: string;
  target: string;
  relationship_type: string;
  evidence?: {
    file_path: string;
    line_start: number;
    line_end: number;
    code_snippet?: string;
  };
}

export interface KnowledgeGraphSchema {
  repository_id: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  stats: Record<string, number>;
}

export interface ImpactAnalysisResult {
  target_entity_id: string;
  target_name: string;
  target_file: string;
  direct_callers: GraphNode[];
  indirect_callers: GraphNode[];
  dependent_modules: string[];
  affected_files: string[];
  related_tests: GraphNode[];
  impact_score: number;
  traversal_path: Array<{ from: string; to: string; relation: string; reason: string }>;
}

export interface AIQueryResponse {
  answer: string;
  evidence: Array<{ file_path: string; line_start: number; line_end: number; code_snippet?: string }>;
  related_entities: GraphNode[];
  relationships: GraphEdge[];
  source_files: string[];
  llm_available: boolean;
  provider: string;
}

export async function fetchActiveRepository() {
  const res = await fetch("/api/repositories/active");
  if (!res.ok) throw new Error("Failed to fetch active repository");
  return res.json();
}

export async function analyzeRepository(repository_source: string) {
  const res = await fetch("/api/repositories/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ repository_source }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Analysis failed" }));
    throw new Error(err.detail || "Analysis failed");
  }
  return res.json();
}

export async function fetchRecentRepositories(): Promise<Array<{ id: string; name: string; owner: string; path: string; languages: string[]; total_files: number; total_lines: number; stats: Record<string, number> }>> {
  const res = await fetch("/api/repositories/recent");
  if (!res.ok) return [];
  return res.json();
}

export async function fetchKnowledgeGraph(): Promise<KnowledgeGraphSchema> {
  const res = await fetch("/api/repositories/graph");
  if (!res.ok) throw new Error("Failed to fetch knowledge graph");
  return res.json();
}

export async function fetchImpactAnalysis(entity_id: string): Promise<ImpactAnalysisResult> {
  const res = await fetch(`/api/repositories/impact/${encodeURIComponent(entity_id)}`);
  if (!res.ok) throw new Error("Impact analysis failed");
  return res.json();
}

export async function queryAI(question: string, repository_id: string = "active"): Promise<AIQueryResponse> {
  const res = await fetch("/api/repositories/ai/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, repository_id }),
  });
  if (!res.ok) throw new Error("AI query failed");
  return res.json();
}

export async function fetchGitHistory() {
  const res = await fetch("/api/repositories/history");
  if (!res.ok) throw new Error("Failed to fetch git history");
  return res.json();
}

export async function fetchReports() {
  const res = await fetch("/api/repositories/reports");
  if (!res.ok) throw new Error("Failed to fetch reports");
  return res.json();
}

export async function fetchFileContent(path: string): Promise<{ path: string; filename: string; line_count: number; lines: string[] }> {
  const res = await fetch(`/api/repositories/file?path=${encodeURIComponent(path)}`);
  if (!res.ok) throw new Error(`Failed to fetch file content: ${path}`);
  return res.json();
}

export interface AIHistoryItem {
  id: number;
  repository_id: string;
  question: string;
  answer: string;
  provider: string;
  evidence: Array<{ file_path: string; line_start: number; line_end: number; code_snippet?: string }>;
  source_files: string[];
  created_at: string;
}

export async function fetchAIHistory(): Promise<AIHistoryItem[]> {
  const res = await fetch("/api/repositories/ai/history");
  if (!res.ok) return [];
  return res.json();
}

export async function fetchWorkspaceSettings(): Promise<Record<string, any>> {
  const res = await fetch("/api/settings/workspace");
  if (!res.ok) throw new Error("Failed to fetch workspace settings");
  return res.json();
}

export async function saveWorkspaceSettings(updates: Record<string, any>): Promise<Record<string, any>> {
  const res = await fetch("/api/settings/workspace", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to save workspace settings");
  return res.json();
}

export async function fetchLLMSettings() {
  const res = await fetch("/api/settings/llm");
  if (!res.ok) throw new Error("Failed to fetch LLM settings");
  return res.json();
}

export async function fetchHealthStatus(): Promise<Record<string, any>> {
  const res = await fetch("/api/health");
  if (!res.ok) throw new Error("Health check failed");
  return res.json();
}
