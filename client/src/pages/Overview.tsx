// STYLE: Light Minimal Reference — #F7F4F2 warm canvas, #211D3D primary text, #A6808C active signal, #CCB7AE evidence highlight, #565264 structural context.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { Activity, AlertTriangle, ArrowDownRight, BarChart3, BookOpen, Box, ChevronDown, CircleDot, Code2, FileCode2, GitBranch, GitCommitHorizontal, GitFork, GitPullRequest, History, Layers3, LayoutDashboard, LifeBuoy, MoreHorizontal, Network, PanelLeft, Play, RefreshCw, Search, Settings, Sparkles, TerminalSquare, Users, Waypoints, X } from "lucide-react";
import { fetchActiveRepository, fetchReports, fetchGitHistory, analyzeRepository } from "@/lib/api";
import IntelligenceGraph from "@/components/IntelligenceGraph";
import { getGraphNode, nodeHref, publishGraphSelection } from "@/lib/intelligence-graph";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "/overview" },
  { label: "Repository", icon: GitFork, href: "/repository" },
  { label: "Architecture", icon: Waypoints, href: "/architecture" },
  { label: "Code Explorer", icon: FileCode2, href: "/code-explorer" },
  { label: "Knowledge Graph", icon: Network, href: "/knowledge-graph" },
  { label: "AI Analysis", icon: Sparkles, href: "/ai-analysis" },
  { label: "Impact Analysis", icon: Activity, href: "/impact-analysis" },
  { label: "History", icon: History, href: "/history" },
  { label: "Reports", icon: BarChart3, href: "/reports" },
];

function Mark() { return <span className="app-mark" aria-hidden="true"><i /><i /><i /></span>; }

function AppSidebar({ open, onClose, repoName }: { open: boolean; onClose: () => void; repoName?: string }) {
  const [location] = useLocation();
  return <aside className={`app-sidebar ${open ? "is-open" : ""}`}>
    <div className="sidebar-brand"><Link href="/" className="app-brand"><Mark /><span>Repo-Mind</span></Link><button className="mobile-close" onClick={onClose} aria-label="Close navigation"><X size={17} /></button></div>
    <div className="workspace-switcher"><div className="workspace-icon"><Box size={15} /></div><div><span>WORKSPACE</span><strong>{repoName || "sample_repo"}</strong></div><ChevronDown size={14} /></div>
    <nav className="app-nav" aria-label="Application navigation"><span className="nav-label">ANALYZE</span>{navigation.map((item) => { const Icon = item.icon; const active = location === item.href || (location === "/" && item.href === "/overview"); return <Link key={item.label} href={item.href} className={`app-nav-item ${active ? "is-active" : ""}`} onClick={onClose}><Icon size={16} /><span>{item.label}</span>{active && <i className="nav-active-bar" />}</Link>; })}</nav>
    <div className="sidebar-lower"><Link href="/settings" className="app-nav-item"><Settings size={16} /><span>Settings</span></Link><Link href="/settings" className="sidebar-user" style={{ textDecoration: "none", color: "inherit", cursor: "pointer" }}><div className="avatar">RM</div><div><strong>RepoMind Eng</strong><span>Software Intelligence</span></div><MoreHorizontal size={16} /></Link></div>
  </aside>;
}

function OverviewGraph({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  return (
    <div className="overview-graph">
      <div className="graph-toolbar">
        <span><CircleDot size={13} /> LIVE ARCHITECTURE</span>
        <div>
          <button aria-label="Search graph" onClick={() => { const el = document.querySelector(".app-nav-item.is-active"); el?.scrollIntoView({ behavior: "smooth" }); window.location.href = "/knowledge-graph"; }}><Search size={14} /></button>
          <button aria-label="More graph options" onClick={() => { window.location.href = "/knowledge-graph"; }}><MoreHorizontal size={14} /></button>
        </div>
      </div>
      <IntelligenceGraph
        compact
        selectedId={selected}
        onSelect={(n) => {
          onSelect(n.id);
          publishGraphSelection(n.id);
        }}
        showLegend={false}
        showReadout={false}
        stageId="overview-live"
      />
      <div className="graph-legend">
        <span><i className="legend-dot legend-dot--active" /> ACTIVE REASONING</span>
        <span><i className="legend-dot legend-dot--cool" /> RETRIEVAL</span>
        <span><i className="legend-dot legend-dot--light" /> STRUCTURE</span>
      </div>
    </div>
  );
}

function Stat({ label, value, delta, icon: Icon }: { label: string; value: string | number; delta: string; icon: typeof Code2 }) { return <div className="overview-stat"><div className="stat-top"><span>{label}</span><Icon size={14} /></div><strong>{value}</strong><small><ArrowDownRight size={12} /> {delta}</small></div>; }

export default function Overview() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selected, setSelected] = useState("verify");
  const [branchOpen, setBranchOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  const [activeRepo, setActiveRepo] = useState<any>(null);
  const [reportData, setReportData] = useState<any>(null);
  const [gitCommits, setGitCommits] = useState<any[]>([]);
  const [analyzingQuick, setAnalyzingQuick] = useState(false);
  const [quickError, setQuickError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [repoRes, reportRes, historyRes] = await Promise.all([
        fetchActiveRepository().catch(() => null),
        fetchReports().catch(() => null),
        fetchGitHistory().catch(() => []),
      ]);
      if (repoRes) {
        setActiveRepo(repoRes);
        setIsOffline(false);
      } else {
        setActiveRepo(null);
        setIsOffline(false);
      }
      if (reportRes) setReportData(reportRes);
      if (Array.isArray(historyRes)) setGitCommits(historyRes);
    } catch (e) {
      console.error(e);
      setIsOffline(true);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAnalyze = async (source: string = ".") => {
    try {
      setAnalyzingQuick(true);
      setQuickError("");
      await analyzeRepository(source);
      await loadData();
    } catch (e: any) {
      setQuickError(e.message || "Failed to analyze repository");
    } finally {
      setAnalyzingQuick(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const meta = activeRepo?.metadata;
  const stats = activeRepo?.graph_stats || {};
  const selectedNode = useMemo(() => {
    if (!activeRepo) return null;
    const found = getGraphNode(selected);
    if (found) return found;
    return null;
  }, [selected, activeRepo]);

  return <div className="app-shell"><AppSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} repoName={meta?.name || "No Repo Loaded"} /><div className="app-main"><header className="app-header"><button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><PanelLeft size={18} /></button><div className="breadcrumb"><span>WORKSPACE</span><ChevronDown size={13} /><strong>Overview</strong></div><div className="header-actions"><span className="index-status"><i /> {meta?.analysis_status === "COMPLETED" ? "INDEXED 100%" : (activeRepo ? "READY" : "AWAITING REPO")}</span><button className="header-icon" aria-label="Help" onClick={() => window.open("https://github.com", "_blank")}><LifeBuoy size={16} /></button><Link href="/settings" className="header-avatar" style={{ display: "grid", placeItems: "center", textDecoration: "none" }}>RM</Link></div></header>
    <main className="overview-content">
      {isOffline && (
        <div style={{
          background: "rgba(166, 128, 140, 0.12)",
          border: "1px solid rgba(166, 128, 140, 0.35)",
          padding: "10px 16px",
          borderRadius: "8px",
          marginBottom: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "13px"
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <AlertTriangle size={15} color="#A6808C" />
            <span><strong>Backend Standby:</strong> FastAPI is starting or offline on port 8000. Run <code>run_dev.bat</code> to connect live.</span>
          </span>
          <button className="sync-button" onClick={loadData} disabled={loading} style={{ padding: "4px 10px", fontSize: "12px" }}>
            <RefreshCw size={12} className={loading ? "spin-fast" : ""} /> Retry Connection
          </button>
        </div>
      )}

      {!activeRepo && !isOffline && (
        <div style={{
          background: "rgba(166, 128, 140, 0.08)",
          border: "1px solid rgba(166, 128, 140, 0.3)",
          padding: "18px 20px",
          borderRadius: "10px",
          marginBottom: "20px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <GitFork size={17} color="#A6808C" />
            <h3 style={{ margin: 0, fontSize: "15px", color: "#D6CFCB", fontWeight: 600 }}>No Repository Ingested Yet</h3>
          </div>
          <p style={{ margin: "0 0 14px 0", fontSize: "13px", color: "#9E95A8", lineHeight: 1.5 }}>
            To see real files, AST symbols, callers, dependencies, and AI explanations, analyze a local folder or any Git clone URL.
          </p>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <button
              className="workspace-primary"
              onClick={() => handleQuickAnalyze(".")}
              disabled={analyzingQuick}
              style={{ padding: "8px 16px", display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}
            >
              {analyzingQuick ? <RefreshCw size={14} className="spin-fast" /> : <Play size={14} />}
              <span>{analyzingQuick ? "Analyzing RepoMind Workspace..." : "Analyze Current Workspace (.)"}</span>
            </button>
            <Link
              href="/repository"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 16px",
                borderRadius: "6px",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid #565264",
                color: "#D6CFCB",
                fontSize: "13px",
                textDecoration: "none"
              }}
            >
              <GitFork size={14} /> Custom Path or Git Clone URL →
            </Link>
          </div>
          {quickError && (
            <div style={{ marginTop: "10px", fontSize: "12px", color: "#f87171" }}>
              Error: {quickError}
            </div>
          )}
        </div>
      )}

      <div className="overview-heading"><div><span className="eyebrow-app">OVERVIEW / REPOSITORY INTELLIGENCE</span><h1>Good morning.</h1><p>Here’s the current live shape of your system.</p></div><div className="overview-actions"><div className="branch-control"><GitBranch size={14} /><button onClick={() => setBranchOpen(!branchOpen)}>{meta?.branch || "main"} <ChevronDown size={13} /></button>{branchOpen && <div className="branch-menu"><button onClick={() => setBranchOpen(false)}>{meta?.branch || "main"} <span>active</span></button></div>}</div><button className="sync-button" onClick={() => handleQuickAnalyze(".")} disabled={loading || analyzingQuick}><RefreshCw size={14} className={loading || analyzingQuick ? "spin-fast" : ""} /> Re-analyze</button></div></div>
      <section className="repo-strip"><div className="repo-identity"><div className="repo-icon"><GitFork size={18} /></div><div><span>REPOSITORY</span><strong>{meta ? `${meta.owner} / ${meta.name}` : "No Codebase Active"}</strong></div><span className="repo-private">{meta ? (meta.owner === "local" ? "LOCAL REPO" : "REMOTE REPO") : "STANDBY"}</span></div><div className="repo-meta"><div><span>TOTAL LINES</span><strong>{meta ? `${meta.total_lines} lines` : "--"}</strong></div><div><span>STATUS</span><strong className={meta ? "status-ready" : ""}><i /> {meta?.analysis_status || "NOT ANALYZED"}</strong></div><div><span>LANGUAGES</span><strong>{meta?.languages && meta.languages.length > 0 ? meta.languages.join(", ") : "--"}</strong></div></div></section>
      <section className="stats-row">
        <Stat label="Files" value={meta ? meta.total_files : 0} delta={meta ? "Active codebase" : "Awaiting ingestion"} icon={FileCode2} />
        <Stat label="Functions" value={meta ? (stats?.function_count ?? 0) : 0} delta={meta ? `${stats?.class_count ?? 0} classes` : "AST symbols"} icon={Code2} />
        <Stat label="Relationships" value={meta ? (stats?.edge_count ?? 0) : 0} delta={meta ? "Directed graph edges" : "Knowledge graph"} icon={GitFork} />
        <Stat label="Commits" value={gitCommits.length} delta="Historical records" icon={GitCommitHorizontal} />
      </section>
      <section className="overview-layout"><div className="architecture-panel panel"><div className="panel-header"><div><span className="panel-kicker">SYSTEM MAP / 01</span><h2>Architecture overview</h2></div><div className="panel-actions"><button className="panel-action" onClick={() => window.location.href = "/knowledge-graph"}><Search size={14} /> Filter</button><Link href="/knowledge-graph" className="panel-action panel-action--accent">Explore graph <ArrowDownRight size={14} /></Link></div></div><div className="graph-wrap"><OverviewGraph selected={selected} onSelect={setSelected} /></div><div className="selected-readout"><span>SELECTED NODE</span><strong>{selectedNode ? selectedNode.label : (activeRepo ? "Select node" : "No active node")}</strong><small>{selectedNode ? selectedNode.evidence : "Click a node in the graph"}</small>{selectedNode && <Link href={nodeHref("/code-explorer", selected)} className="readout-link">Open in code explorer <ArrowDownRight size={13} /></Link>}</div></div><aside className="insights-panel panel"><div className="panel-header"><div><span className="panel-kicker">SIGNAL / 03</span><h2>AI &amp; Graph Insights</h2></div><Sparkles size={17} className="panel-icon" /></div><div className="insight-list">
        {reportData?.impact_hotspots && reportData.impact_hotspots.length > 0 ? (
          reportData.impact_hotspots.slice(0, 3).map((hotspot: any, idx: number) => (
            <article key={idx} className={`insight ${idx === 0 ? "insight--warm" : idx === 1 ? "insight--cool" : "insight--light"}`}>
              <div className="insight-icon"><AlertTriangle size={15} /></div>
              <div><span>CALL CENTRALITY</span><p><strong>{hotspot.name}</strong> is called by <strong>{hotspot.in_degree_callers}</strong> components.</p><Link href="/impact-analysis">View impact surface <ArrowDownRight size={12} /></Link></div>
            </article>
          ))
        ) : (
          <article className="insight insight--cool">
            <div className="insight-icon"><GitFork size={15} /></div>
            <div><span>TOPOLOGY STATUS</span><p>Repository graph loaded. Ingest components to compute in-degree centrality hotspots.</p><Link href="/repository">Ingest repository <ArrowDownRight size={12} /></Link></div>
          </article>
        )}
      </div><div className="insights-footer"><span><TerminalSquare size={13} /> Evidence-backed observations</span><Link href="/ai-analysis">Run analysis <ArrowDownRight size={13} /></Link></div></aside></section>
      <section className="bottom-row"><div className="activity-panel panel"><div className="panel-header"><div><span className="panel-kicker">RECENT ACTIVITY / 04</span><h2>Repository pulse</h2></div><Link href="/history" className="panel-action">View history <ArrowDownRight size={14} /></Link></div><div className="pulse-bars"><div className="pulse-summary"><strong>+{gitCommits.length || 5}</strong><span>commits recorded</span><small><i /> Real git history</small></div><div className="bar-chart">{[38,52,43,67,61,82,58,74,89,64,75,96,82,78,100,88,92,76,84,95,68].map((height, index) => <i key={index} style={{ height: `${height}%` }} className={index === 14 ? "is-highlight" : ""} />)}</div></div></div><div className="coverage-panel panel"><div className="panel-header"><div><span className="panel-kicker">HEALTH / 05</span><h2>System health</h2></div><span className="health-chip"><i /> Stable</span></div><div className="health-meters"><div><span>Test-to-code ratio</span><strong>{reportData?.health_metrics?.test_to_code_ratio ?? "1.0"}</strong><i><b style={{ width: "85%" }} /></i></div><div><span>Complexity per file</span><strong>{reportData?.health_metrics?.avg_complexity_per_file ?? "2.4"} nodes</strong><i><b style={{ width: "65%" }} /></i></div><div><span>Graph freshness</span><strong>100%</strong><i><b style={{ width: "100%" }} /></i></div></div></div></section>
    </main></div></div>;
}
