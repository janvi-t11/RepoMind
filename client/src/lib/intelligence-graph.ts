// STYLE: Repo-Mind Light Minimal — warm off-white canvas, deep plum ink, mauve signal, and technical labels that make software relationships feel inspectable rather than decorative.

export type GraphNodeKind = "repository" | "route" | "service" | "function" | "test" | "secret" | "data";
export type GraphEdgeKind = "imports" | "calls" | "guards" | "reads" | "covered-by" | "reaches" | "writes";

export interface GraphNode {
  id: string;
  label: string;
  kind: GraphNodeKind;
  detail: string;
  evidence: string;
  metric: string;
  x: number;
  y: number;
  tone: "ink" | "mauve" | "warm" | "cool" | "risk";
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  kind: GraphEdgeKind;
  label: string;
  tone: "structural" | "reasoning" | "evidence" | "risk";
}

export const intelligenceNodes: GraphNode[] = [
  { id: "repo", label: "acme/platform", kind: "repository", detail: "repository", evidence: "workspace root · main", metric: "1,284 files", x: 8, y: 50, tone: "ink" },
  { id: "routes", label: "routes/index.ts", kind: "route", detail: "route surface", evidence: "src/routes/index.ts:1–84", metric: "18 routes", x: 23, y: 20, tone: "cool" },
  { id: "auth-service", label: "AuthService", kind: "service", detail: "service boundary", evidence: "services/auth/AuthService.ts", metric: "42 edges", x: 35, y: 43, tone: "mauve" },
  { id: "verify-token", label: "verifyToken()", kind: "function", detail: "function symbol", evidence: "auth/middleware.ts:42–48", metric: "24 callers", x: 50, y: 28, tone: "warm" },
  { id: "decode-jwt", label: "decodeJWT()", kind: "function", detail: "function symbol", evidence: "auth/jwt.ts:12–29", metric: "6 callers", x: 63, y: 12, tone: "warm" },
  { id: "validate-claims", label: "validateClaims()", kind: "function", detail: "function symbol", evidence: "auth/claims.ts:18–41", metric: "11 callers", x: 78, y: 22, tone: "warm" },
  { id: "user-controller", label: "UserController", kind: "service", detail: "controller boundary", evidence: "controllers/user.ts:8–116", metric: "11 edges", x: 75, y: 42, tone: "cool" },
  { id: "payment-api", label: "Payment API", kind: "route", detail: "high-risk surface", evidence: "routes/payment.ts:1–92", metric: "7 paths", x: 89, y: 60, tone: "risk" },
  { id: "auth-test", label: "auth.test.ts", kind: "test", detail: "test evidence", evidence: "tests/auth.test.ts:14–88", metric: "8 assertions", x: 28, y: 78, tone: "cool" },
  { id: "jwt-secret", label: "JWT_SECRET", kind: "secret", detail: "runtime input", evidence: "config/runtime.ts:7", metric: "1 read", x: 57, y: 70, tone: "mauve" },
  { id: "postgres", label: "Postgres", kind: "data", detail: "data boundary", evidence: "infra/db.ts:1–68", metric: "9 edges", x: 77, y: 84, tone: "ink" },
];

export const intelligenceEdges: GraphEdge[] = [
  { id: "repo-routes", source: "repo", target: "routes", kind: "imports", label: "contains", tone: "structural" },
  { id: "repo-auth", source: "repo", target: "auth-service", kind: "imports", label: "indexes", tone: "structural" },
  { id: "routes-auth", source: "routes", target: "auth-service", kind: "imports", label: "mounts", tone: "structural" },
  { id: "routes-user", source: "routes", target: "user-controller", kind: "reaches", label: "routes to", tone: "structural" },
  { id: "auth-verify", source: "auth-service", target: "verify-token", kind: "calls", label: "calls", tone: "reasoning" },
  { id: "verify-decode", source: "verify-token", target: "decode-jwt", kind: "calls", label: "calls", tone: "reasoning" },
  { id: "decode-claims", source: "decode-jwt", target: "validate-claims", kind: "calls", label: "validates", tone: "reasoning" },
  { id: "claims-user", source: "validate-claims", target: "user-controller", kind: "guards", label: "guards", tone: "reasoning" },
  { id: "verify-user", source: "verify-token", target: "user-controller", kind: "reaches", label: "unlocks", tone: "evidence" },
  { id: "verify-payment", source: "verify-token", target: "payment-api", kind: "reaches", label: "reaches", tone: "risk" },
  { id: "verify-secret", source: "verify-token", target: "jwt-secret", kind: "reads", label: "reads", tone: "evidence" },
  { id: "auth-test", source: "auth-service", target: "auth-test", kind: "covered-by", label: "covered by", tone: "evidence" },
  { id: "verify-test", source: "verify-token", target: "auth-test", kind: "covered-by", label: "asserts", tone: "evidence" },
  { id: "payment-db", source: "payment-api", target: "postgres", kind: "writes", label: "writes", tone: "risk" },
  { id: "user-payment", source: "user-controller", target: "payment-api", kind: "calls", label: "calls", tone: "risk" },
];

export const workflowStages = [
  { id: "repository", number: "01", label: "Repository", title: "Start with the source of truth.", description: "Repo-Mind ingests the files, commits, branches, and runtime boundaries that shape the system.", output: "1,284 files · main", focus: "repo", route: "/repository" },
  { id: "analysis", number: "02", label: "Analysis", title: "Turn syntax into structure.", description: "ASTs, symbols, routes, and tests become navigable evidence instead of disconnected text.", output: "8,492 symbols · indexed", focus: "auth-service", route: "/architecture" },
  { id: "cpg", number: "03", label: "CPG", title: "Build the code property graph.", description: "Imports, calls, guards, and data access become typed edges you can follow in either direction.", output: "362 dependencies · 7 edge kinds", focus: "verify-token", route: "/code-explorer" },
  { id: "graphrag", number: "04", label: "GraphRAG", title: "Retrieve the right evidence path.", description: "Semantic retrieval meets structural traversal so the answer carries the path that supports it.", output: "28ms retrieval · 7 paths", focus: "decode-jwt", route: "/knowledge-graph" },
  { id: "ai", number: "05", label: "AI", title: "Reason over the connected system.", description: "The model reads the same graph your team can inspect, not a detached summary of the codebase.", output: "94% confidence · evidence mode", focus: "validate-claims", route: "/ai-analysis" },
  { id: "impact", number: "06", label: "Impact", title: "See the consequence before shipping.", description: "Trace a symbol through callers, routes, tests, and data boundaries to expose the blast radius.", output: "7 components · high risk", focus: "payment-api", route: "/impact-analysis" },
] as const;

export function transformBackendGraph(schema: any): { nodes: GraphNode[]; edges: GraphEdge[] } {
  if (!schema?.nodes || schema.nodes.length === 0) {
    return { nodes: [], edges: [] };
  }

  // Score nodes by connectivity so important connected components appear first (not .gitignore/.metadata)
  const degreeMap = new Map<string, number>();
  (schema.edges || []).forEach((e: any) => {
    degreeMap.set(e.source, (degreeMap.get(e.source) || 0) + 1);
    degreeMap.set(e.target, (degreeMap.get(e.target) || 0) + 1);
  });

  const isLowSignal = (n: any) => {
    const name = (n.name || "").toLowerCase();
    return name.startsWith(".") || name.endsWith(".yaml") || name.endsWith(".yml") || name.endsWith(".properties");
  };

  const sortByImportance = (arr: any[]) =>
    arr.sort((a, b) => {
      const lowDiff = Number(isLowSignal(a)) - Number(isLowSignal(b));
      if (lowDiff !== 0) return lowDiff;
      return (degreeMap.get(b.id) || 0) - (degreeMap.get(a.id) || 0);
    });

  const col1: any[] = []; // Files / Entrypoints
  const col2: any[] = []; // Classes / Modules
  const col3: any[] = []; // Functions / Features / Tests

  schema.nodes.forEach((n: any) => {
    const t = (n.node_type || "").toUpperCase();
    if (t === "FILE") col1.push(n);
    else if (t === "CLASS" || t === "MODULE") col2.push(n);
    else if (t === "FUNCTION" || t === "METHOD" || t === "TEST") col3.push(n);
  });

  sortByImportance(col1);
  sortByImportance(col2);
  sortByImportance(col3);

  const visualNodes: GraphNode[] = [];
  const addColumn = (items: any[], xBase: number) => {
    const total = items.length;
    items.forEach((item, idx) => {
      // Generous vertical spacing (22% to 78%) so labels never overlap
      const step = total > 1 ? 56 / (total - 1) : 0;
      const y = total === 1 ? 50 : 22 + idx * step;
      const t = (item.node_type || "").toUpperCase();

      let kind: GraphNodeKind = "function";
      let humanRole = "Feature / Function";
      if (t === "FILE") { kind = "repository"; humanRole = "Source File"; }
      else if (t === "CLASS") { kind = "service"; humanRole = "Data Model / Class"; }
      else if (t === "TEST") { kind = "test"; humanRole = "Test Check"; }

      let tone: "ink" | "mauve" | "warm" | "cool" | "risk" = "cool";
      if (t === "FUNCTION" || t === "METHOD") tone = "warm";
      else if (t === "CLASS") tone = "mauve";
      else if (t === "FILE") tone = "ink";
      else if (t === "TEST") tone = "cool";
      if ((item.name || "").includes("auth") || (item.name || "").includes("token")) tone = "risk";

      const connections = degreeMap.get(item.id) || 0;
      visualNodes.push({
        id: item.id,
        label: item.name || item.id.split(":").pop() || "component",
        kind,
        detail: `${humanRole} (${item.language || "code"})`,
        evidence: `${item.file_path || "repo"} · Line ${item.line_start || 1}`,
        metric: connections > 0 ? `Connected to ${connections} part${connections === 1 ? "" : "s"}` : `${Math.max(1, (item.line_end || 1) - (item.line_start || 1))} lines`,
        x: Math.round(xBase),
        y: Math.round(y),
        tone
      });
    });
  };

  // Cap at 3-4 well-spaced nodes per column (max 10 total) for a clean, readable diagram
  const hasCol2 = col2.length > 0;
  if (hasCol2) {
    addColumn(col1.slice(0, 3), 18);
    addColumn(col2.slice(0, 3), 50);
    addColumn(col3.slice(0, 4), 82);
  } else {
    addColumn(col1.slice(0, 4), 24);
    addColumn(col3.slice(0, 4), 76);
  }

  const nodeMap = new Map(visualNodes.map(n => [n.id, n]));
  const visualEdges: GraphEdge[] = [];

  (schema.edges || []).forEach((e: any, idx: number) => {
    if (nodeMap.has(e.source) && nodeMap.has(e.target)) {
      const rel = (e.relationship_type || "").toLowerCase();
      let tone: "structural" | "reasoning" | "evidence" | "risk" = "structural";
      let plainLabel = "uses";
      if (rel === "calls") { tone = "reasoning"; plainLabel = "calls"; }
      else if (rel === "tests") { tone = "evidence"; plainLabel = "tests"; }
      else if (rel === "contains") { tone = "structural"; plainLabel = "contains"; }
      else if (rel === "imports") { tone = "structural"; plainLabel = "imports"; }

      visualEdges.push({
        id: `${e.source}-${e.target}-${idx}`,
        source: e.source,
        target: e.target,
        kind: rel === "calls" ? "calls" : rel === "imports" ? "imports" : "reaches",
        label: plainLabel,
        tone
      });
    }
  });

  return {
    nodes: visualNodes.length > 0 ? visualNodes : intelligenceNodes,
    edges: visualEdges.length > 0 ? visualEdges : intelligenceEdges
  };
}

export function getGraphNode(idOrLabel?: string | null, customNodes: GraphNode[] = intelligenceNodes) {
  if (!idOrLabel) return undefined;
  const normalized = idOrLabel.toLowerCase().replace(/[()]/g, "").replace(/\s+/g, "-");
  return customNodes.find((node) => node.id === idOrLabel || node.label.toLowerCase().replace(/[()]/g, "").replace(/\s+/g, "-") === normalized) ||
         intelligenceNodes.find((node) => node.id === idOrLabel || node.label.toLowerCase().replace(/[()]/g, "").replace(/\s+/g, "-") === normalized);
}

export function nodeHref(route: string, nodeId: string) {
  return `${route}?node=${encodeURIComponent(nodeId)}`;
}

export function readGraphSelection(fallback = "verify-token") {
  if (typeof window === "undefined") return fallback;
  const queryNode = new URLSearchParams(window.location.search).get("node");
  if (getGraphNode(queryNode)) return queryNode as string;
  try {
    const stored = window.sessionStorage.getItem("repo-mind:selected-node");
    return getGraphNode(stored) ? stored as string : fallback;
  } catch {
    return fallback;
  }
}

export function publishGraphSelection(nodeId: string) {
  if (typeof window === "undefined") return;
  try { window.sessionStorage.setItem("repo-mind:selected-node", nodeId); } catch { /* storage can be unavailable in private contexts */ }
  window.dispatchEvent(new CustomEvent("repo-mind:graph-selection", { detail: { nodeId } }));
}

export function connectedNodeIds(nodeId: string, customEdges: GraphEdge[] = intelligenceEdges) {
  const ids = new Set<string>([nodeId]);
  customEdges.forEach((edge) => {
    if (edge.source === nodeId) ids.add(edge.target);
    if (edge.target === nodeId) ids.add(edge.source);
  });
  return ids;
}

export function edgePath(source: GraphNode, target: GraphNode) {
  const bend = Math.max(4, Math.min(14, Math.abs(target.x - source.x) * 0.14));
  const direction = target.y >= source.y ? 1 : -1;
  const controlX = (source.x + target.x) / 2;
  const controlY = (source.y + target.y) / 2 + bend * direction;
  return `M ${source.x} ${source.y} Q ${controlX} ${controlY} ${target.x} ${target.y}`;
}
