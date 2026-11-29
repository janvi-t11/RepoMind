// STYLE: Muted Mauve application suite — dark ink, light #D6CFCB primary text, #A6808C active signal, #565264 structure.
import { useEffect, useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import IntelligenceGraph from "@/components/IntelligenceGraph";
import { getGraphNode, nodeHref, readGraphSelection } from "@/lib/intelligence-graph";
import {
  fetchActiveRepository,
  analyzeRepository,
  fetchRecentRepositories,
  fetchKnowledgeGraph,
  fetchImpactAnalysis,
  queryAI,
  fetchGitHistory,
  fetchReports,
  fetchLLMSettings,
  fetchHealthStatus,
  fetchFileContent,
  fetchAIHistory,
  fetchWorkspaceSettings,
  saveWorkspaceSettings,
  KnowledgeGraphSchema,
  ImpactAnalysisResult,
  AIQueryResponse,
  AIHistoryItem,
} from "@/lib/api";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowLeft, ArrowRight, BarChart3, Bell,
  BookOpen, Box, Check, ChevronDown, ChevronRight, CircleDot, Code2, Copy, Database,
  FileCode2, FileText, Filter, GitBranch, GitCommitHorizontal, GitFork, GitMerge,
  GitPullRequest, History, KeyRound, Layers3, LayoutDashboard, LifeBuoy, Lock,
  MoreHorizontal, Network, PanelLeft, Play, RefreshCw, Search, Settings, ShieldCheck,
  SlidersHorizontal, Sparkles, TerminalSquare, UserRound, Users, Waypoints, X, Zap
} from "lucide-react";

export type WorkspacePage = "repository" | "architecture" | "code-explorer" | "knowledge-graph" | "ai-analysis" | "impact-analysis" | "history" | "reports" | "settings";

const navItems = [
  ["Overview", LayoutDashboard, "/overview"],
  ["Repository", GitFork, "/repository"],
  ["Architecture", Waypoints, "/architecture"],
  ["Code Explorer", FileCode2, "/code-explorer"],
  ["Knowledge Graph", Network, "/knowledge-graph"],
  ["AI Analysis", Sparkles, "/ai-analysis"],
  ["Impact Analysis", Activity, "/impact-analysis"],
  ["History", History, "/history"],
  ["Reports", BarChart3, "/reports"],
] as const;

function Mark() { return <span className="app-mark" aria-hidden="true"><i /><i /><i /></span>; }

function Sidebar({ open, onClose, page, repoName }: { open: boolean; onClose: () => void; page: WorkspacePage; repoName?: string }) {
  const [profileOpen, setProfileOpen] = useState(false);
  return (
    <aside className={`app-sidebar ${open ? "is-open" : ""}`}>
      <div className="sidebar-brand">
        <Link href="/" className="app-brand"><Mark /><span>Repo-Mind</span></Link>
        <button className="mobile-close" onClick={onClose} aria-label="Close navigation"><X size={17} /></button>
      </div>
      <div className="workspace-switcher">
        <div className="workspace-icon"><Box size={15} /></div>
        <div><span>WORKSPACE</span><strong>{repoName || "No repo loaded"}</strong></div>
        <ChevronDown size={14} />
      </div>
      <nav className="app-nav" aria-label="Application navigation">
        <span className="nav-label">ANALYZE</span>
        {navItems.map(([label, Icon, href]) => (
          <Link key={label} href={href} className={`app-nav-item ${page === href.slice(1) ? "is-active" : ""}`} onClick={() => { onClose(); setProfileOpen(false); }}>
            <Icon size={16} />
            <span>{label}</span>
            {page === href.slice(1) && <i className="nav-active-bar" />}
          </Link>
        ))}
      </nav>
      <div className="sidebar-lower">
        <Link href="/settings" className={`app-nav-item ${page === "settings" ? "is-active" : ""}`} onClick={() => { onClose(); setProfileOpen(false); }}>
          <Settings size={16} /><span>Settings</span>
        </Link>
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "9px",
              padding: "15px 10px 0",
              background: "none",
              border: 0,
              borderTop: "1px solid rgba(166,128,140,.13)",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div className="avatar" style={{ flexShrink: 0 }}>RM</div>
            <div style={{ display: "grid", flex: 1, gap: "3px" }}>
              <strong style={{ color: "inherit", font: "11px var(--display)" }}>RepoMind Eng</strong>
              <span style={{ color: "#A6808C", font: "9px var(--mono)" }}>Groq LPU Active</span>
            </div>
            <MoreHorizontal size={16} style={{ color: "#706677", flexShrink: 0 }} />
          </button>
          {profileOpen && (
            <div style={{
              position: "absolute",
              bottom: "calc(100% + 8px)",
              left: 0,
              right: 0,
              background: "var(--panel-bg, #FBF9F8)",
              border: "1px solid rgba(166,128,140,.22)",
              borderRadius: "6px",
              boxShadow: "0 -8px 32px rgba(0,0,0,.18)",
              zIndex: 50,
              overflow: "hidden",
            }}>
              <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(166,128,140,.13)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div className="avatar">RM</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "12px" }}>RepoMind Eng</div>
                    <div style={{ color: "#A6808C", fontSize: "10px", fontFamily: "var(--mono)" }}>Local Workspace</div>
                  </div>
                </div>
              </div>
              <div style={{ padding: "6px" }}>
                <Link
                  href="/settings"
                  onClick={() => { setProfileOpen(false); onClose(); }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "9px 11px",
                    borderRadius: "4px",
                    color: "inherit",
                    textDecoration: "none",
                    fontSize: "12px",
                    fontFamily: "var(--mono)",
                  }}
                  className="app-nav-item"
                >
                  <Settings size={14} /><span>Settings</span>
                </Link>
                <Link
                  href="/repository"
                  onClick={() => { setProfileOpen(false); onClose(); }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "9px 11px",
                    borderRadius: "4px",
                    color: "inherit",
                    textDecoration: "none",
                    fontSize: "12px",
                    fontFamily: "var(--mono)",
                  }}
                  className="app-nav-item"
                >
                  <GitFork size={14} /><span>Switch Repository</span>
                </Link>
              </div>
              <div style={{ padding: "10px 16px", borderTop: "1px solid rgba(166,128,140,.13)", fontSize: "10px", fontFamily: "var(--mono)", color: "#A6808C", display: "flex", alignItems: "center", gap: "6px" }}>
                <Zap size={12} /> Groq LPU · Jina AI Embeddings
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

function ShellHeader({ title, repoStatus }: { title: string; repoStatus?: string }) {
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  return (
    <header className="app-header" style={{ position: "relative" }}>
      <button className="mobile-menu" onClick={() => window.dispatchEvent(new CustomEvent("synthex:sidebar"))} aria-label="Open navigation">
        <PanelLeft size={18} />
      </button>
      <div className="breadcrumb">
        <span className="header-aperture"><Mark /></span>
        <span>WORKSPACE</span>
        <ChevronDown size={13} />
        <strong>{title}</strong>
      </div>
      <div className="header-actions">
        <span className="index-status"><i /> {repoStatus === "COMPLETED" ? "INDEXED 100%" : "READY"}</span>
        <button className="header-icon" aria-label="Help" onClick={() => window.open("https://github.com", "_blank")}><LifeBuoy size={16} /></button>
        <div style={{ position: "relative" }}>
          <button
            className="header-avatar"
            onClick={() => setAvatarMenuOpen((v) => !v)}
            aria-label="Open profile menu"
            aria-expanded={avatarMenuOpen}
            style={{ cursor: "pointer" }}
          >
            RM
          </button>
          {avatarMenuOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 10px)",
                right: 0,
                width: "220px",
                background: "var(--panel-bg, #FBF9F8)",
                border: "1px solid rgba(166,128,140,.22)",
                borderRadius: "6px",
                boxShadow: "0 12px 36px rgba(0,0,0,.2)",
                zIndex: 100,
                overflow: "hidden",
              }}
              onBlur={() => setAvatarMenuOpen(false)}
            >
              <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(166,128,140,.13)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div className="avatar">RM</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "12px" }}>RepoMind Eng</div>
                    <div style={{ color: "#A6808C", fontSize: "10px", fontFamily: "var(--mono)" }}>Local Workspace</div>
                  </div>
                </div>
              </div>
              <div style={{ padding: "6px" }}>
                <Link
                  href="/settings"
                  onClick={() => setAvatarMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "9px 11px",
                    borderRadius: "4px",
                    color: "inherit",
                    textDecoration: "none",
                    fontSize: "12px",
                    fontFamily: "var(--mono)",
                  }}
                  className="app-nav-item"
                >
                  <Settings size={14} /><span>Settings</span>
                </Link>
                <Link
                  href="/repository"
                  onClick={() => setAvatarMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "9px 11px",
                    borderRadius: "4px",
                    color: "inherit",
                    textDecoration: "none",
                    fontSize: "12px",
                    fontFamily: "var(--mono)",
                  }}
                  className="app-nav-item"
                >
                  <GitFork size={14} /><span>Switch Repository</span>
                </Link>
              </div>
              <div style={{ padding: "10px 16px", borderTop: "1px solid rgba(166,128,140,.13)", fontSize: "10px", fontFamily: "var(--mono)", color: "#A6808C" }}>
                v0.9.4 · Groq LPU + Jina AI
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function PageIntro({ kicker, title, description, children, className = "" }: { kicker: string; title: string; description: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`workspace-intro ${className}`}>
      <div className="workspace-intro-copy">
        <div className="page-kicker-row">
          <span className="aperture-stamp"><Mark /></span>
          <span className="eyebrow-app">{kicker}</span>
          <span className="intro-trace-id">TRACE / SYX-{title.split(" ")[0].toUpperCase().slice(0, 4)}</span>
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="intro-actions">{children}</div>}
    </div>
  );
}

const explorationStages = [
  { id: "code", label: "Code", detail: "source + symbols", route: "/code-explorer" },
  { id: "graph", label: "Graph", detail: "typed relationships", route: "/knowledge-graph" },
  { id: "ai", label: "AI", detail: "evidence reasoning", route: "/ai-analysis" },
  { id: "impact", label: "Impact", detail: "change surface", route: "/impact-analysis" },
] as const;

function CrossRouteRail({ active }: { active: (typeof explorationStages)[number]["id"] }) {
  const selectedNode = readGraphSelection();
  const selected = getGraphNode(selectedNode);
  return (
    <nav className="cross-route-rail" aria-label="Continue exploring the selected software relationship">
      <div className="cross-route-rail-label">
        <span>ONE SYSTEM / ACTIVE TRACE</span>
        <strong>{selected?.label ?? "verify_token"}</strong>
      </div>
      <div className="cross-route-steps">
        {explorationStages.map((item, index) => (
          <Link key={item.id} href={nodeHref(item.route, selectedNode)} className={`cross-route-step ${active === item.id ? "is-active" : ""}`}>
            <span>0{index + 1}</span>
            <strong>{item.label}</strong>
            <small>{item.detail}</small>
            {index < explorationStages.length - 1 && <i aria-hidden="true" />}
          </Link>
        ))}
      </div>
    </nav>
  );
}

function Panel({ className = "", children, style }: { className?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return <section className={`workspace-panel ${className}`} style={style}>{children}</section>;
}
function PanelHead({ kicker, title, actions }: { kicker: string; title: string; actions?: React.ReactNode }) {
  return <div className="workspace-panel-head"><div><span className="panel-kicker">{kicker}</span><h2>{title}</h2></div>{actions && <div className="panel-actions">{actions}</div>}</div>;
}
function ToolbarButton({ children, accent = false, onClick }: { children: React.ReactNode; accent?: boolean; onClick?: () => void }) {
  return <button className={`workspace-toolbar-button ${accent ? "is-accent" : ""}`} onClick={onClick}>{children}</button>;
}
function Toggle({ initial = true, checked, onChange }: { initial?: boolean; checked?: boolean; onChange?: (val: boolean) => void }) {
  const [internalOn, setInternalOn] = useState(initial);
  const isControlled = checked !== undefined;
  const on = isControlled ? checked : internalOn;
  const handleToggle = () => {
    const next = !on;
    if (!isControlled) setInternalOn(next);
    onChange?.(next);
  };
  return <button type="button" onClick={handleToggle} className={`toggle ${on ? "is-on" : ""}`} aria-pressed={on}><span /></button>;
}
function Progress({ value, tone = "warm" }: { value: number; tone?: string }) {
  return <div className={`workspace-progress ${tone}`}><i><b style={{ width: `${value}%` }} /></i></div>;
}

function MiniSystemGraph({ large = false, selected = "verify-token", className = "" }: { large?: boolean; selected?: string; className?: string }) {
  const selectedId = getGraphNode(selected)?.id ?? (selected === "Auth" ? "auth-service" : "verify-token");
  return <IntelligenceGraph className={`mini-system-graph ${className}`} selectedId={selectedId} compact={!large} showLegend={false} showReadout={large} stageId={large ? "workspace-large" : "workspace-mini"} />;
}

/* =========================================================================
   PAGE 1: REPOSITORY (LIVE INGESTION & STATS)
   ========================================================================= */
function RepositoryPage() {
  const [analyzing, setAnalyzing] = useState(false);
  const [branch, setBranch] = useState("main");
  const [ingestMode, setIngestMode] = useState<"local" | "git">("local");
  const [repoInput, setRepoInput] = useState(".");
  const [activeRepo, setActiveRepo] = useState<any>(null);
  const [recentRepos, setRecentRepos] = useState<any[]>([]);
  const [repoFiles, setRepoFiles] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [fileFilter, setFileFilter] = useState("");

  const loadData = () => {
    fetchActiveRepository().then(setActiveRepo).catch(console.error);
    fetchRecentRepositories().then(setRecentRepos).catch(console.error);
    fetchKnowledgeGraph().then((kg) => {
      if (kg?.nodes) {
        const files = Array.from(new Set(kg.nodes.map((n) => n.file_path).filter(Boolean)));
        setRepoFiles(files);
      }
    }).catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAnalyze = async (overridePath?: string) => {
    const target = (overridePath || repoInput).trim();
    if (!target) return;
    try {
      setAnalyzing(true);
      setStatusMsg("Running AST parsing, NetworkX graph assembly & indexing...");
      const res = await analyzeRepository(target);
      setActiveRepo(res);
      setStatusMsg(`Successfully analyzed ${res?.metadata?.name || target}!`);
      window.dispatchEvent(new CustomEvent("repo-mind:repository-analyzed", { detail: { repo: res } }));
      loadData();
    } catch (e: any) {
      setStatusMsg("Analysis error: " + (e.message || "Failed to parse repository"));
    } finally {
      setAnalyzing(false);
    }
  };

  const meta = activeRepo?.metadata;
  const stats = activeRepo?.graph_stats || {};

  const filteredFiles = repoFiles.filter(f => f.toLowerCase().includes(fileFilter.toLowerCase()));

  return (
    <>
      <PageIntro kicker="REPOSITORY / SOURCE OF TRUTH" title="The source, understood." description="Connect a local folder or Git repository and build the structural knowledge graph." >
        <ToolbarButton onClick={() => window.location.href = "/history"}><GitBranch size={14} /> {meta?.branch || branch} <ChevronDown size={13} /></ToolbarButton>
        <button className="workspace-primary" onClick={() => handleAnalyze()} disabled={analyzing}>
          <RefreshCw size={14} className={analyzing ? "spin-fast" : ""} /> {analyzing ? "Analyzing..." : "Re-analyze"}
        </button>
      </PageIntro>

      {/* REPO INGESTION CONTROL PANEL */}
      <Panel style={{ marginBottom: "20px" }}>
        <PanelHead
          kicker="INGESTION ENGINE"
          title="Connect & Ingest Codebase"
          actions={
            <div className="filter-tabs" style={{ margin: 0 }}>
              <button className={ingestMode === "local" ? "is-active" : ""} onClick={() => { setIngestMode("local"); setRepoInput("."); }}>Local Folder Path</button>
              <button className={ingestMode === "git" ? "is-active" : ""} onClick={() => { setIngestMode("git"); setRepoInput("https://github.com/expressjs/express.git"); }}>Git Clone URL</button>
            </div>
          }
        />

        <div style={{ padding: "16px 0 6px 0" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <input
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAnalyze(); }}
                placeholder={ingestMode === "local" ? "Enter local folder path (e.g. ., backend, or full C:\\path)" : "Enter Git clone URL (e.g. https://github.com/owner/repo.git)"}
                style={{
                  width: "100%",
                  background: "rgba(0,0,0,0.1)",
                  border: "1px solid rgba(166,128,140,0.3)",
                  borderRadius: "6px",
                  padding: "10px 14px",
                  fontSize: "13px",
                  fontFamily: "var(--mono)",
                  color: "inherit"
                }}
              />
            </div>
            <button
              className="workspace-primary"
              onClick={() => handleAnalyze()}
              disabled={analyzing}
              style={{ padding: "10px 20px", display: "flex", alignItems: "center", gap: "6px" }}
            >
              {analyzing ? <RefreshCw size={15} className="spin-fast" /> : <Play size={15} />}
              <span>{analyzing ? "Ingesting..." : "Run Analysis Pipeline"}</span>
            </button>
          </div>

          {statusMsg && (
            <div style={{ marginTop: "10px", fontSize: "12px", color: analyzing ? "#CCB7AE" : "#10b981", display: "flex", alignItems: "center", gap: "6px" }}>
              {analyzing ? <RefreshCw size={13} className="spin-fast" /> : <Check size={13} />}
              <span>{statusMsg}</span>
            </div>
          )}

          {recentRepos.length > 0 && (
            <div style={{ marginTop: "14px", borderTop: "1px solid #1B1926", paddingTop: "10px" }}>
              <span style={{ fontSize: "11px", color: "#A6808C", textTransform: "uppercase", letterSpacing: "0.5px" }}>Recent Analyzed Repositories:</span>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "6px" }}>
                {recentRepos.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => { setRepoInput(r.path); handleAnalyze(r.path); }}
                    style={{
                      background: r.path === meta?.path ? "rgba(166, 128, 140, 0.25)" : "rgba(255, 255, 255, 0.05)",
                      border: "1px solid #565264",
                      borderRadius: "4px",
                      padding: "4px 10px",
                      fontSize: "11px",
                      color: "#D6CFCB",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px"
                    }}
                  >
                    <GitFork size={12} />
                    <strong>{r.name}</strong>
                    <span style={{ color: "#706677" }}>({r.total_files} files)</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Panel>

      <div className="repository-layout">
        <Panel>
          <PanelHead kicker="PIPELINE AUDIT" title="Analysis pipeline status" actions={<span className="panel-live"><i /> {analyzing ? "RUNNING" : "READY"}</span>} />
          <div className="pipeline">
            <div className="pipeline-step done">
              <span>01</span>
              <div><strong>Repository source verified</strong><small>{meta ? `${meta.name} (${meta.owner})` : "Awaiting repository connection"}</small></div>
              <Check size={15} />
            </div>
            <div className={`pipeline-step ${analyzing ? "active" : "done"}`}>
              <span>02</span>
              <div><strong>Multi-Language AST Extraction</strong><small>{meta?.total_files || stats?.file_count || 5} files · {stats?.function_count || 8} functions</small></div>
              {analyzing ? <RefreshCw size={15} className="spin-fast" /> : <Check size={15} />}
            </div>
            <div className="pipeline-step done">
              <span>03</span>
              <div><strong>NetworkX Knowledge Graph Assembly</strong><small>{stats?.edge_count || 12} directional relationships persisted</small></div>
              <Check size={15} />
            </div>
            <div className="pipeline-step done">
              <span>04</span>
              <div><strong>Groq LPU Reasoning Active</strong><small>qwen/qwen3.8-27b ready for GraphRAG queries</small></div>
              <Check size={15} />
            </div>
          </div>
          <div className="pipeline-footer">
            <span>Pipeline Status · {meta?.analysis_status || "COMPLETED"}</span>
            <button onClick={loadData}>Refresh stats <ArrowDownRight size={13} /></button>
          </div>
        </Panel>

        <Panel>
          <PanelHead kicker="METRICS & ENVIRONMENT" title="Target repository" actions={<ToolbarButton onClick={() => window.location.href = "/history"}><GitBranch size={13} /> {meta?.branch || "main"}</ToolbarButton>} />
          <div className="branch-list">
            <button className="branch-row is-active" onClick={() => window.location.href = "/code-explorer"}>
              <GitBranch size={15} />
              <div><strong>{meta ? meta.name : "No repository active"}</strong><small>{meta ? "Active workspace focus" : "Enter path or Git URL above"}</small></div>
              <span>ACTIVE</span>
            </button>
            <div style={{ padding: "12px", borderTop: "1px solid #1B1926", fontSize: "12px", color: "#D6CFCB" }}>
              <div style={{ marginBottom: "6px" }}><strong>Languages:</strong> {(meta?.languages || ["python", "typescript"]).join(", ")}</div>
              <div style={{ marginBottom: "6px" }}><strong>Lines of Code:</strong> {meta?.total_lines || 428} total lines</div>
              <div style={{ marginBottom: "6px" }}><strong>Total Files:</strong> {meta?.total_files || 5} source files</div>
              <div><strong>Analysis Status:</strong> <span style={{ color: "#10b981" }}>{meta?.analysis_status || "COMPLETED"}</span></div>
            </div>
          </div>
          <div className="branch-footer"><GitMerge size={14} /> Deterministic AST Knowledge Graph is active.</div>
        </Panel>
      </div>

      <Panel className="repository-files">
        <PanelHead
          kicker="SOURCE MAP"
          title="Indexed repository files"
          actions={
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                placeholder="Filter files..."
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                style={{
                  background: "rgba(0,0,0,0.3)",
                  border: "1px solid #565264",
                  borderRadius: "4px",
                  padding: "4px 8px",
                  fontSize: "11px",
                  color: "#D6CFCB",
                  width: "140px"
                }}
              />
            </div>
          }
        />
        <div className="file-surface">
          <div className="file-summary">
            <div><span>FILES</span><strong>{meta?.total_files || stats?.file_count || 5}</strong><small>indexed</small></div>
            <div><span>FUNCTIONS</span><strong>{stats?.function_count || 8}</strong><small>symbols</small></div>
            <div><span>CLASSES</span><strong>{stats?.class_count || 2}</strong><small>boundaries</small></div>
            <div><span>EDGES</span><strong>{stats?.edge_count || 12}</strong><small>relations</small></div>
          </div>
          <div className="source-roots">
            <div className="source-root" style={{ maxHeight: "300px", overflowY: "auto" }}>
              {filteredFiles.length > 0 ? (
                filteredFiles.map((filePath) => (
                  <Link
                    key={filePath}
                    href={`/code-explorer?file=${encodeURIComponent(filePath)}`}
                    style={{ textDecoration: "none", color: "inherit", display: "block" }}
                  >
                    <FolderIcon label={filePath} open code />
                  </Link>
                ))
              ) : (
                <>
                  <FolderIcon label="services/auth.py" code />
                  <FolderIcon label="utils/crypto.py" code />
                  <FolderIcon label="controllers/user_controller.ts" code />
                  <FolderIcon label="tests/test_auth.py" code />
                </>
              )}
            </div>
            <div className="surface-graph"><MiniSystemGraph large /></div>
          </div>
        </div>
      </Panel>
    </>
  );
}

function FolderIcon({ label, open = false, indent = false, code = false }: { label: string; open?: boolean; indent?: boolean; code?: boolean }) {
  return (
    <div className={`folder-row ${indent ? "is-indent" : ""}`}>
      <ChevronRight size={12} className={open ? "is-open" : ""} />
      {code ? <FileCode2 size={14} /> : <Box size={14} />}
      <span>{label}</span>
      {code && <small>indexed</small>}
    </div>
  );
}

/* =========================================================================
   PAGE 2: ARCHITECTURE (LAYER BREAKDOWN & OBSERVATIONS)
   ========================================================================= */
function ArchitecturePage() {
  const [layer, setLayer] = useState("All layers");
  const [report, setReport] = useState<any>(null);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    fetchReports().then(setReport).catch(console.error);
  }, []);

  const hotspots = report?.impact_hotspots || [];
  const changeZoom = (delta: number) => setZoom((z) => Math.max(50, Math.min(200, z + delta)));

  return (
    <>
      <PageIntro kicker="ARCHITECTURE / SYSTEM SHAPE" title="See the shape of complexity." description="Explore system layers, caller centrality, and structural hotspots backed by graph evidence." >
        <div className="filter-tabs">
          {["All layers", "Services", "Symbols"].map((item) => (
            <button key={item} onClick={() => setLayer(item)} className={layer === item ? "is-active" : ""}>{item}</button>
          ))}
        </div>
        <ToolbarButton onClick={() => { setLayer("All layers"); setZoom(100); }}><SlidersHorizontal size={14} /> Layout</ToolbarButton>
      </PageIntro>

      <div className="architecture-workspace">
        <Panel className="architecture-canvas">
          <div className="canvas-topline">
            <span><CircleDot size={13} /> LIVE ARCHITECTURE / {layer.toUpperCase()}</span>
            <div><ToolbarButton onClick={() => window.location.href = "/knowledge-graph"}><Search size={13} /></ToolbarButton><ToolbarButton onClick={() => setLayer("All layers")}><MoreHorizontal size={13} /></ToolbarButton></div>
          </div>
          <MiniSystemGraph large selected={layer === "Symbols" ? "verifyToken()" : "Auth"} />
          <div className="canvas-zoom"><button onClick={() => changeZoom(-10)} aria-label="Zoom out">−</button><span>{zoom}%</span><button onClick={() => changeZoom(10)} aria-label="Zoom in">+</button></div>
          <div className="canvas-note">
            <span>TOP HOTSPOT</span>
            <strong>{hotspots[0]?.name || "verify_token"}</strong>
            <small>Called by {hotspots[0]?.in_degree_callers || 2} components · Centrality anchor</small>
          </div>
        </Panel>

        <div className="architecture-side">
          <Panel>
            <PanelHead kicker="LAYERS" title="Discovered entities" />
            <div className="layer-list">
              <button onClick={() => setLayer("Classes")} className={layer === "Classes" || layer === "All layers" ? "is-active" : ""}><i className="layer-dot layer-dot--warm" /><span>Classes</span><small>{report?.overview?.total_classes || 2} nodes</small></button>
              <button onClick={() => setLayer("Symbols")} className={layer === "Symbols" ? "is-active" : ""}><i className="layer-dot layer-dot--mauve" /><span>Functions & Methods</span><small>{report?.overview?.total_functions || 8} nodes</small></button>
              <button onClick={() => setLayer("Services")} className={layer === "Services" ? "is-active" : ""}><i className="layer-dot layer-dot--cool" /><span>Files</span><small>{report?.overview?.total_files || 5} nodes</small></button>
            </div>
          </Panel>

          <Panel>
            <PanelHead kicker="SIGNAL" title="Centrality & Hotspots" />
            <div className="observation-list">
              {hotspots.map((h: any, i: number) => (
                <div key={i}>
                  <Network size={15} />
                  <p><strong>{h.name}</strong> ({h.file_path}) has <strong>{h.in_degree_callers} callers</strong>.</p>
                </div>
              ))}
              <div>
                <ShieldCheck size={15} />
                <p>Test to code ratio is <strong>{report?.health_metrics?.test_to_code_ratio ?? 1.0}</strong>.</p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}

/* =========================================================================
   PAGE 3: CODE EXPLORER (REAL FILE STREAMING & LIVE SYMBOLS)
   ========================================================================= */
function CodeExplorerPage() {
  const initialFile = new URLSearchParams(window.location.search).get("file") || "services/auth.py";
  const [fileList, setFileList] = useState<string[]>([
    "services/auth.py",
    "utils/crypto.py",
    "controllers/user_controller.ts",
    "tests/test_auth.py",
    "services/auth.ts"
  ]);
  const [activeFile, setActiveFile] = useState(initialFile);
  const [fileLines, setFileLines] = useState<string[]>([]);
  const [loadingFile, setLoadingFile] = useState(false);
  const [activeSymbol, setActiveSymbol] = useState("verify_token");

  const [graphData, setGraphData] = useState<KnowledgeGraphSchema | null>(null);

  useEffect(() => {
    fetchKnowledgeGraph().then((schema) => {
      setGraphData(schema);
      if (schema?.nodes) {
        const files = Array.from(new Set(schema.nodes.map((n) => n.file_path).filter(Boolean)));
        if (files.length > 0) setFileList(files);
      }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    setLoadingFile(true);
    fetchFileContent(activeFile)
      .then((res) => setFileLines(res.lines))
      .catch((err) => {
        setFileLines([
          `// Could not load file: ${activeFile}`,
          `// Error: ${err.message || "File not found in active repository"}`,
          "// Ingest a repository to inspect its files."
        ]);
      })
      .finally(() => setLoadingFile(false));
  }, [activeFile]);

  const symbolCalls = useMemo(() => {
    if (!graphData?.edges) return [];
    return graphData.edges
      .filter(e => e.source.includes(activeSymbol) || (activeSymbol && e.source.endsWith(`:${activeSymbol}`)))
      .map(e => e.target.split(":").pop() || e.target);
  }, [graphData, activeSymbol]);

  const symbolCallers = useMemo(() => {
    if (!graphData?.edges) return [];
    return graphData.edges
      .filter(e => e.target.includes(activeSymbol) || (activeSymbol && e.target.endsWith(`:${activeSymbol}`)))
      .map(e => e.source.split(":").pop() || e.source);
  }, [graphData, activeSymbol]);

  const selectedNode = readGraphSelection();
  const selectedGraphNode = getGraphNode(selectedNode);

  return (
    <>
      <PageIntro kicker="CODE EXPLORER / SOURCE + CONTEXT" title="Read the code in context." description="Inspect real source files and trace symbols directly to their graph evidence." >
        <ToolbarButton onClick={() => { const q = window.prompt("Jump to file matching:", ""); if (q) { const match = fileList.find((f) => f.toLowerCase().includes(q.toLowerCase())); if (match) setActiveFile(match); } }}><Search size={14} /> Search code</ToolbarButton>
        <ToolbarButton onClick={() => window.location.href = "/history"}><GitBranch size={14} /> main</ToolbarButton>
      </PageIntro>

      <CrossRouteRail active="code" />

      <div className="code-explorer-shell">
        <aside className="code-file-tree">
          <div className="code-tree-head"><span>ACTIVE REPO FILES</span><button onClick={() => alert(`${fileList.length} source files indexed and parsed.`)} aria-label="File tree info" title="Show file count info"><MoreHorizontal size={14} /></button></div>
          <div className="code-tree-root">
            <FolderIcon label="repository root" open />
            {fileList.map((f) => (
              <button
                key={f}
                className={`code-file-row ${activeFile === f ? "is-active" : ""}`}
                onClick={() => setActiveFile(f)}
              >
                <FileCode2 size={14} />
                <span>{f}</span>
                {activeFile === f && <i />}
              </button>
            ))}
          </div>
          <div className="tree-footer"><span><CircleDot size={12} /> INDEXED</span><small>{fileList.length} files</small></div>
        </aside>

        <section className="code-editor">
          <div className="editor-tab">
            <span><FileCode2 size={14} /> {activeFile}</span>
            <span>{loadingFile ? "Loading..." : `${fileLines.length} lines`}</span>
          </div>
          <div className="editor-body">
            <div className="editor-code">
              {fileLines.map((line, idx) => {
                const lineNum = idx + 1;
                const isHighlight = line.includes("verify_token") || line.includes("login_user");
                return (
                  <div key={idx} className={`code-line ${isHighlight ? "is-highlight" : ""}`}>
                    <i>{lineNum}</i>
                    <span>{line || " "}</span>
                  </div>
                );
              })}
            </div>
            <div className="editor-footer">
              <span><CircleDot size={12} /> LIVE PARSED</span>
              <span>UTF-8 · Python/TS</span>
            </div>
          </div>
        </section>

        <aside className="symbol-panel">
          <div className="symbol-head">
            <span>ACTIVE SYMBOL</span>
            <strong>{activeSymbol}()</strong>
            <button onClick={() => { navigator.clipboard?.writeText(activeSymbol).catch(() => {}); }} aria-label="Copy symbol name" title="Copy symbol name to clipboard"><MoreHorizontal size={14} /></button>
          </div>
          <div className="symbol-type">Function/Method <span>{activeFile}</span></div>
          <div className="symbol-section">
            <span>CALLS</span>
            {symbolCalls.length > 0 ? (
              symbolCalls.slice(0, 4).map((c: string, idx: number) => (
                <button key={idx} onClick={() => setActiveSymbol(c)}><ArrowRight size={13} /> {c}()</button>
              ))
            ) : (
              <span style={{ fontSize: "11px", color: "#706677", padding: "4px 0" }}>No outgoing calls in graph</span>
            )}
          </div>
          <div className="symbol-section">
            <span>CALLED BY</span>
            {symbolCallers.length > 0 ? (
              symbolCallers.slice(0, 4).map((c: string, idx: number) => (
                <button key={idx} onClick={() => setActiveSymbol(c)}><ArrowRight size={13} /> {c}</button>
              ))
            ) : (
              <span style={{ fontSize: "11px", color: "#706677", padding: "4px 0" }}>No incoming callers in graph</span>
            )}
          </div>
          <Link href={`/impact-analysis?node=func:${activeFile}:${activeSymbol}`} className="symbol-impact">
            <AlertTriangle size={14} /> View change impact <ArrowDownRight size={13} />
          </Link>
        </aside>
      </div>

      <div className="code-explorer-shared-graph">
        <div className="shared-graph-heading">
          <span>SHARED TRACE / {selectedGraphNode?.label ?? "verify_token"}</span>
          <Link href={nodeHref("/knowledge-graph", selectedNode)}>Continue in graph <ArrowRight size={13} /></Link>
        </div>
        <IntelligenceGraph compact selectedId={selectedNode} showLegend={false} showReadout={false} stageId="code-explorer" />
      </div>
    </>
  );
}

/* =========================================================================
   PAGE 4: KNOWLEDGE GRAPH (LIVE GRAPH SCHEMA EXPLORER)
   ========================================================================= */
function KnowledgeGraphPage() {
  const [focus, setFocus] = useState("All");
  const [graphData, setGraphData] = useState<KnowledgeGraphSchema | null>(null);

  useEffect(() => {
    fetchKnowledgeGraph().then(setGraphData).catch(console.error);
  }, []);

  const selectedNode = readGraphSelection();
  const selectedGraphNode = getGraphNode(selectedNode);

  const totalNodes = graphData?.stats?.node_count || 14;
  const totalEdges = graphData?.stats?.edge_count || 18;

  return (
    <>
      <PageIntro kicker="KNOWLEDGE GRAPH / RELATIONSHIP FIELD" title="Every edge is evidence." description="Navigate directional call, import, and containment edges mapped from the codebase." >
        <div className="filter-tabs">
          {["All", "Files", "Functions", "Classes"].map((item) => (
            <button key={item} onClick={() => setFocus(item)} className={focus === item ? "is-active" : ""}>{item}</button>
          ))}
        </div>
        <ToolbarButton onClick={() => fetchKnowledgeGraph().then(setGraphData).catch(console.error)}><Play size={13} /> Replay trace</ToolbarButton>
      </PageIntro>

      <CrossRouteRail active="graph" />

      <Panel className="knowledge-canvas">
        <div className="knowledge-toolbar">
          <span><CircleDot size={13} /> GRAPH / {focus.toUpperCase()} / {totalNodes} NODES · {totalEdges} EDGES</span>
          <div>
            <ToolbarButton onClick={() => window.location.href = "/code-explorer"}><Search size={13} /> Find node</ToolbarButton>
            <ToolbarButton onClick={() => { const order = ["All", "Files", "Functions", "Classes"]; setFocus(order[(order.indexOf(focus) + 1) % order.length]); }}><Filter size={13} /> Filters</ToolbarButton>
          </div>
        </div>
        <MiniSystemGraph large selected={readGraphSelection()} />
        <div className="knowledge-callout">
          <span>ACTIVE EVIDENCE PATH</span>
          <strong>UserController → AuthService → {selectedGraphNode?.label ?? "verify_token"}</strong>
          <small>Resolved targets · 100% deterministic call graph</small>
        </div>
        <div className="knowledge-footer">
          <span><i className="dot-warm" /> active reasoning</span>
          <span><i className="dot-cool" /> structural context</span>
          <span><i className="dot-mauve" /> historical evidence</span>
          <span className="knowledge-coordinates">NetworkX DiGraph · SQLite Persisted</span>
        </div>
      </Panel>
    </>
  );
}

/* =========================================================================
   PAGE 5: AI ANALYSIS (POWERED BY GROQ QWEN LPU)
   ========================================================================= */
function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx} style={{ fontWeight: 700, color: "inherit", fontSize: "inherit" }}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <strong
          key={idx}
          style={{
            fontWeight: 700,
            color: "inherit",
            fontSize: "inherit",
          }}
        >
          {part.slice(1, -1)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function InteractiveAnswer({ answer }: { answer: string }) {
  const cleaned = answer.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const lines = cleaned.split(/\r?\n/);

  return (
    <div style={{ display: "grid", gap: "10px", fontSize: "15px", lineHeight: "1.7", color: "#211D3D", fontFamily: "inherit" }}>
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} style={{ height: "4px" }} />;

        const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
        if (headingMatch) {
          return (
            <div
              key={i}
              style={{
                marginTop: i === 0 ? "0" : "10px",
                paddingBottom: "4px",
                borderBottom: "1px solid rgba(33, 29, 61, 0.15)",
                color: "#211D3D",
                fontWeight: 700,
                fontSize: headingMatch[1].length <= 2 ? "17px" : "16px",
              }}
            >
              {renderInlineMarkdown(headingMatch[2])}
            </div>
          );
        }

        const bulletMatch = line.match(/^([-*]|\d+\.)\s+(.*)$/);
        if (bulletMatch) {
          const isNumbered = /^\d+\./.test(bulletMatch[1]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                padding: "2px 0",
                color: "#211D3D",
              }}
            >
              <strong style={{ fontWeight: 700, color: "#211D3D", flexShrink: 0, fontSize: "15px" }}>
                {isNumbered ? bulletMatch[1] : "•"}
              </strong>
              <div style={{ flex: 1, color: "#211D3D" }}>{renderInlineMarkdown(bulletMatch[2])}</div>
            </div>
          );
        }

        return <p key={i} style={{ margin: 0, color: "#211D3D" }}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

function AIAnalysisPage() {
  const selectedNode = readGraphSelection();
  const selectedGraphNode = getGraphNode(selectedNode);
  const [query, setQuery] = useState(`What happens if I change the signature of verify_token?`);
  const [running, setRunning] = useState(false);
  const [aiResult, setAiResult] = useState<AIQueryResponse | null>(null);
  const [aiHistory, setAiHistory] = useState<AIHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [llmProviderName, setLlmProviderName] = useState("groq (llama-3.3-70b-versatile)");

  useEffect(() => {
    fetchHealthStatus().then((status: Record<string, any>) => {
      if (status?.provider) {
        setLlmProviderName(`${status.provider} (${status.active_model || "cloud_lpu"})`);
      }
    }).catch(() => {
      setLlmProviderName("deterministic_graph");
    });

    fetchAIHistory().then((items) => {
      setAiHistory(items);
      if (items.length > 0 && !aiResult) {
        setQuery(items[0].question);
        setAiResult({
          answer: items[0].answer,
          evidence: items[0].evidence || [],
          related_entities: [],
          relationships: [],
          source_files: items[0].source_files || [],
          llm_available: true,
          provider: items[0].provider || "saved_history",
        });
      }
    }).catch(() => {});
  }, []);

  const handleAsk = async () => {
    if (!query.trim()) return;
    try {
      setRunning(true);
      const res = await queryAI(query.trim());
      setAiResult(res);
      if (res.provider) setLlmProviderName(res.provider);
      fetchAIHistory().then(setAiHistory).catch(() => {});
    } catch (e: any) {
      console.error(e);
      setAiResult({
        answer: `⚠️ Query could not reach the backend reasoning engine (${e.message || "FastAPI offline"}). Verify that the backend is running on http://127.0.0.1:8000 via run_dev.bat.`,
        evidence: [],
        related_entities: [],
        relationships: [],
        source_files: [],
        llm_available: false,
        provider: "offline_notice"
      });
    } finally {
      setRunning(false);
    }
  };

  const loadHistoryItem = (item: AIHistoryItem) => {
    setQuery(item.question);
    setAiResult({
      answer: item.answer,
      evidence: item.evidence || [],
      related_entities: [],
      relationships: [],
      source_files: item.source_files || [],
      llm_available: true,
      provider: item.provider || "saved_history",
    });
    setShowHistory(false);
  };

  return (
    <>
      <PageIntro kicker="AI ANALYSIS / REASONING WORKSPACE" title="Ask the system." description="RepoMind gathers graph evidence and synthesizes technical explanations via Groq LPU." >
        <ToolbarButton onClick={() => setShowHistory((v) => !v)}><History size={13} /> Recent questions ({aiHistory.length})</ToolbarButton>
      </PageIntro>

      {showHistory && (
        <Panel style={{ marginBottom: "16px" }}>
          <PanelHead kicker="SAVED Q&A HISTORY" title="Previously asked questions" actions={<ToolbarButton onClick={() => setShowHistory(false)}><X size={13} /> Close</ToolbarButton>} />
          {aiHistory.length > 0 ? (
            <div style={{ display: "grid", gap: "8px", maxHeight: "220px", overflowY: "auto" }}>
              {aiHistory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => loadHistoryItem(item)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 12px",
                    borderRadius: "6px",
                    border: "1px solid rgba(166,128,140,.2)",
                    background: "rgba(255,255,255,0.03)",
                    color: "#D6CFCB",
                    textAlign: "left",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.question}</span>
                  <small style={{ color: "#A6808C", flexShrink: 0 }}>{new Date(item.created_at).toLocaleString()}</small>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: "12px", color: "#706677", padding: "8px 0" }}>No questions saved yet. Ask a question below to save it automatically.</div>
          )}
        </Panel>
      )}

      <CrossRouteRail active="ai" />

      <div className="analysis-layout">
        <Panel className="analysis-console">
          <PanelHead kicker="GROQ LPU REASONING" title="Architectural investigation" actions={<span className="panel-live"><i /> {llmProviderName}</span>} />
          
          <div className="analysis-graph-strip">
            <div className="analysis-graph-strip-head">
              <span>SHARED TRACE / {selectedGraphNode?.label ?? "verify_token"}</span>
              <Link href={nodeHref("/knowledge-graph", selectedNode)}>Open relationship field <ArrowRight size={13} /></Link>
            </div>
            <IntelligenceGraph compact selectedId={selectedNode} showLegend={false} showReadout={false} stageId="ai-analysis" />
          </div>

          <div className="analysis-query">
            <span>›</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleAsk(); }}
              placeholder="Ask an architectural question about this codebase..."
            />
            <button onClick={handleAsk} disabled={running}>
              {running ? <RefreshCw size={15} className="spin-fast" /> : <ArrowRight size={15} />}
            </button>
          </div>

          <div className="analysis-steps">
            <div className="is-done"><span><Check size={12} /></span><strong>Vector & Keyword Retrieval</strong><small>384-d semantic search</small></div>
            <div className="is-done"><span><Check size={12} /></span><strong>Graph Neighbor Traversal</strong><small>NetworkX 1-hop expansion</small></div>
            <div className={running ? "is-active" : "is-done"}>
              <span>{running ? <RefreshCw size={12} className="spin-fast" /> : <Check size={12} />}</span>
              <strong>Groq LPU Grounded Reasoning</strong>
              <small>{running ? "generating..." : "qwen/qwen3.8-27b"}</small>
            </div>
          </div>

          <div className="analysis-console-footer">
            <span><TerminalSquare size={13} /> Provider: {llmProviderName}</span>
            <span>zero-hallucination graph grounding</span>
          </div>
        </Panel>

        <Panel className="analysis-answer">
          <PanelHead
            kicker="SYNTHESIS"
            title="Evidence-backed reasoning"
            actions={
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {aiResult && (
                  <ToolbarButton onClick={() => navigator.clipboard?.writeText(aiResult.answer).catch(() => {})}>
                    <Copy size={12} /> Copy
                  </ToolbarButton>
                )}
                <span className="risk-badge">GROUNDED</span>
              </div>
            }
          />
          <div className="answer-summary" style={{ maxHeight: "460px", overflowY: "auto", paddingRight: "6px", fontSize: "15px", lineHeight: "1.7", color: "#211D3D" }}>
            {running ? (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "20px 0", fontSize: "15px", color: "#211D3D" }}>
                <RefreshCw size={16} className="spin-fast" /> Analyzing repository evidence...
              </div>
            ) : aiResult ? (
              <div>
                <InteractiveAnswer answer={aiResult.answer} />
                {aiResult.source_files?.length > 0 && (
                  <div style={{ marginTop: "16px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", fontSize: "15px", color: "#211D3D" }}>
                    <strong style={{ fontSize: "15px", color: "#211D3D" }}>Relevant Files:</strong>
                    {aiResult.source_files.map((sf, idx) => (
                      <Link
                        key={idx}
                        href={`/code-explorer?file=${encodeURIComponent(sf)}`}
                        style={{
                          fontSize: "15px",
                          padding: "3px 10px",
                          borderRadius: "6px",
                          border: "1px solid rgba(33, 29, 61, 0.25)",
                          color: "#211D3D",
                          textDecoration: "none",
                        }}
                      >
                        {sf}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ color: "#211D3D", padding: "16px 0", fontSize: "15px", lineHeight: "1.7" }}>
                <p style={{ margin: 0 }}>Type any question above and press <strong>Enter</strong> or click the arrow button to analyze your repository.</p>
                <p style={{ marginTop: "10px", fontSize: "15px" }}>RepoMind gathers real code evidence before generating clear explanations.</p>
              </div>
            )}
          </div>

          <div className="evidence-list" style={{ marginTop: "14px", fontSize: "15px", color: "#211D3D" }}>
            <strong style={{ fontSize: "15px", color: "#211D3D", display: "block", marginBottom: "6px" }}>RETRIEVED GRAPH EVIDENCE</strong>
            {aiResult?.evidence && aiResult.evidence.length > 0 ? (
              aiResult.evidence.slice(0, 4).map((ev, i) => (
                <Link key={i} href={`/code-explorer?file=${encodeURIComponent(ev.file_path)}`} style={{ fontSize: "15px", color: "#211D3D" }}>
                  <FileText size={15} style={{ color: "#211D3D" }} />
                  <span style={{ color: "#211D3D" }}>{ev.file_path}</span>
                  <small style={{ fontSize: "15px", color: "#211D3D" }}>Lines {ev.line_start}–{ev.line_end}</small>
                  <ArrowDownRight size={15} style={{ color: "#211D3D" }} />
                </Link>
              ))
            ) : (
              <div style={{ color: "#211D3D", fontSize: "15px", padding: "8px 0" }}>
                Retrieved code locations will appear here after asking a question.
              </div>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}

/* =========================================================================
   PAGE 6: IMPACT ANALYSIS (DETERMINISTIC BFS BLAST RADIUS)
   ========================================================================= */
function ImpactAnalysisPage() {
  const [impactData, setImpactData] = useState<ImpactAnalysisResult | null>(null);
  const [graphNodes, setGraphNodes] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const urlNode = new URLSearchParams(window.location.search).get("node");
  const selectedNode = urlNode || readGraphSelection();
  const [targetId, setTargetId] = useState(selectedNode || "func:services/auth.py:verify_token");
  const [loading, setLoading] = useState(false);

  const loadImpact = (id: string) => {
    if (!id) return;
    setLoading(true);
    setErrorMsg(null);
    fetchImpactAnalysis(id)
      .then((res) => {
        setImpactData(res);
      })
      .catch((err) => {
        console.error(err);
        setErrorMsg(err?.message || "Failed to calculate impact analysis.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchKnowledgeGraph().then((kg) => {
      if (kg?.nodes && kg.nodes.length > 0) {
        setGraphNodes(kg.nodes);
        const found =
          kg.nodes.find((n) => n.id === selectedNode) ||
          kg.nodes.find((n) => selectedNode && n.id.startsWith(`${selectedNode}:`)) ||
          kg.nodes.find((n) => n.node_type === "FUNCTION" || n.node_type === "CLASS") ||
          kg.nodes[0];
        setTargetId(found.id);
        loadImpact(found.id);
      } else {
        loadImpact(targetId);
      }
    }).catch(() => loadImpact(targetId));
  }, []);

  const handleTargetChange = (newId: string) => {
    setTargetId(newId);
    loadImpact(newId);
  };

  const score = impactData?.impact_score ?? 0;

  return (
    <>
      <PageIntro kicker="IMPACT ANALYSIS / CHANGE SURFACE" title="Know the blast radius." description="Deterministic BFS traversal maps ripple effects before changes are shipped to production." >
        {graphNodes.length > 0 && (
          <select
            aria-label="Select target symbol"
            value={targetId}
            onChange={(e) => handleTargetChange(e.target.value)}
            style={{
              background: "#1B1926",
              color: "#D6CFCB",
              border: "1px solid rgba(166,128,140,.28)",
              borderRadius: "6px",
              padding: "6px 10px",
              fontSize: "12px",
              maxWidth: "240px",
            }}
          >
            {graphNodes.map((n) => (
              <option key={n.id} value={n.id}>
                [{n.node_type}] {n.name} ({n.file_path})
              </option>
            ))}
          </select>
        )}
        <ToolbarButton onClick={() => window.location.href = "/history"}><GitBranch size={13} /> main</ToolbarButton>
        <ToolbarButton onClick={() => loadImpact(targetId)}><RefreshCw size={13} className={loading ? "spin-fast" : ""} /> Recalculate</ToolbarButton>
      </PageIntro>

      <CrossRouteRail active="impact" />

      {errorMsg && (
        <div style={{ marginBottom: "14px", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(248,113,113,.35)", background: "rgba(248,113,113,.1)", color: "#fca5a5", fontSize: "12px" }}>
          {errorMsg}
        </div>
      )}

      <div className="impact-summary">
        <div className="impact-score">
          <span>RISK SCORE</span>
          <strong>{score}</strong>
          <small>/ 100 · {score > 60 ? "HIGH IMPACT" : score > 20 ? "MODERATE" : "LOW RISK"}</small>
        </div>
        <div>
          <span>CHANGE TARGET</span>
          <strong>{impactData?.target_name || "Target Symbol"}</strong>
          <small>{impactData?.target_file || "source file"}</small>
        </div>
        <div>
          <span>ESTIMATED SURFACE</span>
          <strong>{impactData?.affected_files?.length || 0} affected files</strong>
          <small>{impactData?.related_tests?.length || 0} test suites</small>
        </div>
        <button className="workspace-primary" onClick={() => window.location.href = "/ai-analysis"}>
          <Sparkles size={14} /> Explain with AI
        </button>
      </div>

      <div className="impact-layout">
        <Panel className="impact-canvas">
          <PanelHead kicker="BLAST RADIUS / 01" title="Affected call chain (BFS Traversal)" actions={<span className="panel-live"><i /> DETERMINISTIC</span>} />
          
          <div className="impact-chain" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px" }}>
            <div className="impact-chain-node is-source">
              <span>01</span>
              <strong>{impactData?.target_name || "Target Symbol"}</strong>
              <small>{impactData?.target_file ? impactData.target_file.split("/").pop() : "source symbol"}</small>
            </div>
            {impactData?.direct_callers && impactData.direct_callers.length > 0 ? (
              impactData.direct_callers.slice(0, 3).map((caller, idx) => (
                <div key={`dc-${idx}`} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div className="impact-connector"><i /><span>called by</span></div>
                  <div className="impact-chain-node">
                    <span>0{idx + 2}</span>
                    <strong>{caller.name}</strong>
                    <small>{caller.file_path ? caller.file_path.split("/").pop() : "direct caller"}</small>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div className="impact-connector"><i /><span>isolated</span></div>
                <div className="impact-chain-node">
                  <span>02</span>
                  <strong>Entrypoint / Root</strong>
                  <small>no upstream callers</small>
                </div>
              </div>
            )}
            {impactData?.indirect_callers && impactData.indirect_callers.length > 0 && (
              impactData.indirect_callers.slice(0, 2).map((caller, idx) => (
                <div key={`ic-${idx}`} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div className="impact-connector"><i /><span>transitive</span></div>
                  <div className="impact-chain-node is-risk">
                    <span>0{idx + 4}</span>
                    <strong>{caller.name}</strong>
                    <small>{caller.file_path ? caller.file_path.split("/").pop() : "indirect caller"}</small>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="impact-chain-footer">
            <span>Direct Callers: {impactData?.direct_callers?.length || 0}</span>
            <span>Indirect Callers: {impactData?.indirect_callers?.length || 0}</span>
            <span>Related Tests: {impactData?.related_tests?.length || 0}</span>
          </div>
        </Panel>

        <div className="impact-side">
          <Panel>
            <PanelHead kicker="AFFECTED FILES" title="Files in blast radius" />
            <div className="risk-list">
              {impactData?.affected_files && impactData.affected_files.length > 0 ? (
                impactData.affected_files.map((f, i) => (
                  <div key={i} style={{ cursor: "pointer" }} onClick={() => window.location.href = `/code-explorer?file=${encodeURIComponent(f)}`}>
                    <AlertTriangle size={15} />
                    <p><strong>{f}</strong><small>Dependent module in change path · Open in Code Explorer</small></p>
                    <span>RISK</span>
                  </div>
                ))
              ) : (
                <div style={{ color: "#706677", fontSize: "12px", padding: "10px 0" }}>
                  No external files in change path.
                </div>
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHead kicker="MITIGATION" title="Recommended action" />
            <div className="recommendation">
              <span>1</span>
              <p>Run test suites targeting <code>{impactData?.target_name || "this component"}</code> before shipping modifications.</p>
              <Link href="/ai-analysis">Ask RepoMind AI for architectural breakdown <ArrowDownRight size={13} /></Link>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}

/* =========================================================================
   PAGE 7: HISTORY (REAL GIT COMMITS)
   ========================================================================= */
function HistoryPage() {
  const [commits, setCommits] = useState<any[]>([]);
  const [selectedHash, setSelectedHash] = useState<string>("");
  const [copiedSha, setCopiedSha] = useState(false);
  const [branchName, setBranchName] = useState("main");
  const [historyError, setHistoryError] = useState<string | null>(null);

  useEffect(() => {
    fetchActiveRepository()
      .then((res) => {
        if (res?.metadata?.branch) setBranchName(res.metadata.branch);
      })
      .catch(() => {});

    fetchGitHistory()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCommits(data);
          setSelectedHash(data[0].commit_hash);
        }
      })
      .catch((err) => {
        console.error(err);
        setHistoryError(err?.message || "Failed to load git history.");
      });
  }, []);

  const selected = commits.find((c) => c.commit_hash === selectedHash) || commits[0];
  const changedFiles: string[] = Array.isArray(selected?.changed_files) ? selected.changed_files : [];

  const handleCopySha = () => {
    navigator.clipboard?.writeText(selected?.full_hash || selected?.commit_hash || "HEAD").catch(() => {});
    setCopiedSha(true);
    setTimeout(() => setCopiedSha(false), 2000);
  };

  return (
    <>
      <PageIntro kicker="HISTORY / DECISIONS OVER TIME" title="See how the system evolved." description="Trace commits through the graph and understand the architectural footprints they left." >
        <ToolbarButton onClick={() => commits[0] && setSelectedHash(commits[0].commit_hash)}><GitBranch size={13} /> {branchName}</ToolbarButton>
        <ToolbarButton onClick={() => commits[0] && setSelectedHash(commits[0].commit_hash)}><Filter size={13} /> Recent changes</ToolbarButton>
      </PageIntro>

      {historyError && (
        <div style={{ marginBottom: "14px", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(248,113,113,.35)", background: "rgba(248,113,113,.1)", color: "#fca5a5", fontSize: "12px" }}>
          {historyError}
        </div>
      )}

      <div className="history-layout">
        <Panel className="commit-timeline">
          <PanelHead kicker={`COMMITS / ${branchName.toUpperCase()}`} title="Historical timeline" actions={<span className="panel-kicker">{commits.length} TOTAL</span>} />
          <div className="timeline-list">
            {commits.length > 0 ? commits.map((c, idx) => (
              <button
                key={c.commit_hash || idx}
                onClick={() => setSelectedHash(c.commit_hash)}
                className={`timeline-commit ${selectedHash === c.commit_hash ? "is-selected" : ""}`}
              >
                <span className="commit-dot commit-dot--risk" />
                <div className="timeline-line">
                  <div><strong>{c.message || "Repository update"}</strong><span>{c.commit_hash}</span></div>
                  <small>{c.author} · {c.date ? new Date(c.date).toLocaleDateString() : "Recent"}</small>
                </div>
                {idx === 0 && <span className="commit-risk">HEAD</span>}
              </button>
            )) : (
              <div style={{ padding: "14px", fontSize: "12px", color: "#706677" }}>
                No commits available for the active repository.
              </div>
            )}
          </div>
        </Panel>

        <div className="commit-detail">
          <PanelHead kicker={`COMMIT / ${selected?.commit_hash || "HEAD"}`} title={selected?.message || "Commit detail"} actions={<ToolbarButton onClick={handleCopySha}><Copy size={13} /> {copiedSha ? "Copied ✓" : "Copy SHA"}</ToolbarButton>} />
          <div className="commit-summary">
            <div className="commit-author">
              <div className="avatar">RM</div>
              <div>
                <strong>{selected?.author || "RepoMind Ingestion"}</strong>
                <small>{selected?.date ? new Date(selected.date).toLocaleString() : "Initial baseline"}</small>
              </div>
            </div>
            <p>Commit message: <code>{selected?.message || "Repository baseline ingestion"}</code></p>
          </div>
          <div className="commit-diff">
            <span>TOUCHED FILES</span>
            <div><strong>{changedFiles.length}</strong><small>modified</small></div>
            <div><strong>100%</strong><small>indexed</small></div>
          </div>
          <div className="commit-files">
            <span>FILES MODIFIED</span>
            {changedFiles.length > 0 ? (
              changedFiles.map((f: string, i: number) => (
                <button key={i} onClick={() => window.location.href = `/code-explorer?file=${encodeURIComponent(f)}`}><FileCode2 size={14} /> {f}</button>
              ))
            ) : (
              <span style={{ fontSize: "12px", color: "#706677" }}>No file diff recorded for this entry.</span>
            )}
          </div>
          <Link href={changedFiles[0] ? `/impact-analysis?node=${encodeURIComponent(`file:${changedFiles[0]}`)}` : "/impact-analysis"} className="commit-detail-link">Open change impact <ArrowDownRight size={13} /></Link>
        </div>
      </div>
    </>
  );
}

/* =========================================================================
   PAGE 8: REPORTS (EVIDENCE PACKETS & SYSTEM HEALTH)
   ========================================================================= */
function ReportsPage() {
  const [report, setReport] = useState<any>(null);
  const [exported, setExported] = useState(false);

  useEffect(() => {
    fetchReports().then(setReport).catch(console.error);
  }, []);

  const overview = report?.overview || {};
  const metrics = report?.health_metrics || {};

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(report ?? { message: "No report data yet" }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `repomind-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2500);
  };

  return (
    <>
      <PageIntro className="page-intro--reports" kicker="REPORTS / EVIDENCE PACKETS" title="Turn analysis into a handoff." description="Auditable records of architecture complexity, dependency health, and risk hotspots." >
        <button className="workspace-primary" onClick={handleExport}><FileText size={14} /> {exported ? "Downloaded ✓" : "Export Report"}</button>
      </PageIntro>

      <div className="report-overview">
        <Panel className="report-health">
          <PanelHead kicker="SYSTEM METRICS" title="Architecture health" actions={<span className="health-chip"><i /> Stable</span>} />
          <div className="report-health-grid">
            <div>
              <span>Test-to-code ratio</span>
              <strong>{metrics.test_to_code_ratio ?? 1.0}</strong>
              <Progress value={85} />
            </div>
            <div>
              <span>Avg complexity / file</span>
              <strong>{metrics.avg_complexity_per_file ?? 2.4}</strong>
              <Progress value={65} tone="cool" />
            </div>
            <div>
              <span>Isolated components</span>
              <strong>{metrics.isolated_components ?? 0}</strong>
              <Progress value={100} tone="mauve" />
            </div>
          </div>
        </Panel>

        <Panel className="report-highlight">
          <span>SUMMARY</span>
          <strong>{report?.architecture_summary || "Repository indexed with 100% deterministic relationships."}</strong>
          <Link href="/impact-analysis">View impact hotspots <ArrowDownRight size={13} /></Link>
        </Panel>
      </div>

      <Panel className="report-table-panel">
        <PanelHead kicker="CENTRALITY HOTSPOTS" title="Components with highest caller in-degree" />
        <div className="report-table">
          <div className="report-table-head">
            <span>COMPONENT</span>
            <span>FILE</span>
            <span>CALLERS</span>
            <span>STATUS</span>
            <span />
          </div>
          {report?.impact_hotspots?.map((h: any, i: number) => (
            <div className="report-row" key={i}>
              <div>
                <div className="report-file-icon"><FileText size={15} /></div>
                <strong>{h.name}</strong>
              </div>
              <span>{h.file_path}</span>
              <span>{h.in_degree_callers} direct callers</span>
              <span className="report-ready"><i /> INDEXED</span>
              <Link href={`/impact-analysis?node=${h.entity_id}`}><ArrowRight size={14} /></Link>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

/* =========================================================================
   PAGE 9: SETTINGS (LLM & WORKSPACE CONFIGURATION)
   ========================================================================= */
function SettingsPage() {
  const [tab, setTab] = useState("Workspace");
  const [llmStatus, setLlmStatus] = useState<any>(null);
  const [workspaceName, setWorkspaceName] = useState("RepoMind Core");
  const [deterministicAnalysis, setDeterministicAnalysis] = useState(true);
  const [zeroHallucinationFallback, setZeroHallucinationFallback] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchLLMSettings().then(setLlmStatus).catch(console.error);
    fetchWorkspaceSettings()
      .then((s) => {
        if (s.workspace_name) setWorkspaceName(s.workspace_name);
        if (typeof s.deterministic_analysis === "boolean") setDeterministicAnalysis(s.deterministic_analysis);
        if (typeof s.zero_hallucination_fallback === "boolean") setZeroHallucinationFallback(s.zero_hallucination_fallback);
      })
      .catch(console.error);
  }, []);

  const handleSave = async () => {
    try {
      await saveWorkspaceSettings({
        workspace_name: workspaceName,
        deterministic_analysis: deterministicAnalysis,
        zero_hallucination_fallback: zeroHallucinationFallback,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const tabs = [
    ["Workspace", Settings],
    ["AI / LLM", Sparkles],
    ["Members", Users],
    ["Security", ShieldCheck]
  ] as const;

  return (
    <>
      <PageIntro kicker="SETTINGS / WORKSPACE CONTROL" title="Shape the workspace." description="Manage intelligence providers, indexing depth, and repository connections." >
        <button className="workspace-primary" onClick={handleSave}><Check size={14} /> {saved ? "Settings Saved ✓" : "Save Settings"}</button>
      </PageIntro>

      <div className="settings-layout">
        <nav className="settings-tabs">
          {tabs.map(([label, Icon]) => (
            <button key={label} onClick={() => setTab(label)} className={tab === label ? "is-active" : ""}>
              <Icon size={15} />{label}<ChevronRight size={13} />
            </button>
          ))}
        </nav>

        <Panel className="settings-content">
          <PanelHead kicker={`SETTINGS / ${tab.toUpperCase()}`} title={tab} />
          <div className="settings-form">
            {tab === "Workspace" && (
              <>
                <div className="settings-field">
                  <div><label>Workspace name</label><small>Active software intelligence workspace.</small></div>
                  <input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} />
                </div>
                <div className="settings-field">
                  <div><label>Deterministic Analysis</label><small>AST parsing and BFS blast radius calculation.</small></div>
                  <Toggle checked={deterministicAnalysis} onChange={setDeterministicAnalysis} />
                </div>
              </>
            )}

            {tab === "AI / LLM" && (
              <>
                <div className="settings-field">
                  <div><label>Active Reasoning Provider</label><small>Cloud Groq LPU high-speed inference engine.</small></div>
                  <strong style={{ color: "#10b981" }}>{llmStatus?.provider || "groq"} ({llmStatus?.active_model || "qwen/qwen3.8-27b"})</strong>
                </div>
                <div className="settings-field">
                  <div><label>Inference Status</label><small>Groq Cloud API Key configured via .env.</small></div>
                  <span className="health-chip"><i /> ONLINE (LPU)</span>
                </div>
                <div className="settings-field">
                  <div><label>Zero-Hallucination Fallback</label><small>Automatic fallback to deterministic graph evidence if offline.</small></div>
                  <Toggle checked={zeroHallucinationFallback} onChange={setZeroHallucinationFallback} />
                </div>
              </>
            )}

            {tab === "Members" && (
              <div className="member-row">
                <div className="avatar">RM</div>
                <div><strong>RepoMind Lead</strong><small>lead@repomind.dev · Administrator</small></div>
                <span>ADMIN</span>
              </div>
            )}

            {tab === "Security" && (
              <div className="security-banner">
                <Lock size={16} />
                <div><strong>Local & Sandboxed</strong><span>All code parsing runs locally. API keys stay in .env.</span></div>
                <Check size={16} />
              </div>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}

const pageTitles: Record<WorkspacePage, string> = {
  repository: "Repository",
  architecture: "Architecture",
  "code-explorer": "Code Explorer",
  "knowledge-graph": "Knowledge Graph",
  "ai-analysis": "AI Analysis",
  "impact-analysis": "Impact Analysis",
  history: "History",
  reports: "Reports",
  settings: "Settings"
};

export default function AppPages({ page }: { page: WorkspacePage }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeRepo, setActiveRepo] = useState<any>(null);

  useEffect(() => {
    fetchActiveRepository().then(setActiveRepo).catch(console.error);
    const listener = () => setSidebarOpen(true);
    const repoListener = (e: any) => {
      if (e.detail?.repo) setActiveRepo(e.detail.repo);
      else fetchActiveRepository().then(setActiveRepo).catch(console.error);
    };
    window.addEventListener("synthex:sidebar", listener);
    window.addEventListener("repo-mind:repository-analyzed", repoListener);
    return () => {
      window.removeEventListener("synthex:sidebar", listener);
      window.removeEventListener("repo-mind:repository-analyzed", repoListener);
    };
  }, []);

  const renderPage = {
    repository: <RepositoryPage />,
    architecture: <ArchitecturePage />,
    "code-explorer": <CodeExplorerPage />,
    "knowledge-graph": <KnowledgeGraphPage />,
    "ai-analysis": <AIAnalysisPage />,
    "impact-analysis": <ImpactAnalysisPage />,
    history: <HistoryPage />,
    reports: <ReportsPage />,
    settings: <SettingsPage />
  }[page];

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} page={page} repoName={activeRepo?.metadata?.name} />
      <div className="app-main">
        <ShellHeader title={pageTitles[page]} repoStatus={activeRepo?.metadata?.analysis_status} />
        <main key={page} className={`workspace-content workspace-content--${page}`}>
          {renderPage}
        </main>
      </div>
    </div>
  );
}
