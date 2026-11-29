// STYLE: Repo-Mind Light Minimal — a restrained technical graph field where motion reveals structure, mauve marks reasoning, and every relationship remains inspectable.
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  connectedNodeIds,
  edgePath,
  getGraphNode,
  intelligenceEdges,
  intelligenceNodes,
  publishGraphSelection,
  readGraphSelection,
  transformBackendGraph,
  type GraphNode,
  type GraphEdge,
} from "@/lib/intelligence-graph";
import { fetchKnowledgeGraph } from "@/lib/api";

type IntelligenceGraphProps = {
  className?: string;
  selectedId?: string;
  onSelect?: (node: GraphNode) => void;
  compact?: boolean;
  showLegend?: boolean;
  showReadout?: boolean;
  stageId?: string;
  nodes?: GraphNode[];
  edges?: GraphEdge[];
};

function nodeTooltipId(id: string) {
  return `intelligence-node-tip-${id}`;
}

export default function IntelligenceGraph({
  className = "",
  selectedId,
  onSelect,
  compact = false,
  showLegend = true,
  showReadout = true,
  stageId = "system",
  nodes,
  edges,
}: IntelligenceGraphProps) {
  const isLanding = stageId === "hero" || stageId === "capability";
  const [liveNodes, setLiveNodes] = useState<GraphNode[]>(nodes || (isLanding ? intelligenceNodes : []));
  const [liveEdges, setLiveEdges] = useState<GraphEdge[]>(edges || (isLanding ? intelligenceEdges : []));

  useEffect(() => {
    if (nodes && edges) {
      setLiveNodes(nodes);
      setLiveEdges(edges);
      return;
    }
    fetchKnowledgeGraph()
      .then((schema) => {
        const transformed = transformBackendGraph(schema);
        if (transformed.nodes.length > 0) {
          setLiveNodes(transformed.nodes);
          setLiveEdges(transformed.edges);
        }
      })
      .catch(() => {});
  }, [nodes, edges]);

  const [selected, setSelected] = useState(() => selectedId ?? readGraphSelection());
  const [hovered, setHovered] = useState<string | null>(null);
  const activeId = hovered ?? selected;
  const activeNode = useMemo(() => {
    if (liveNodes.length === 0) return null;
    return getGraphNode(activeId, liveNodes) ?? liveNodes[0];
  }, [activeId, liveNodes]);
  const relatedIds = useMemo(() => connectedNodeIds(activeId, liveEdges), [activeId, liveEdges]);

  useEffect(() => {
    if (selectedId && getGraphNode(selectedId, liveNodes)) setSelected(selectedId);
  }, [selectedId, liveNodes]);

  useEffect(() => {
    const handleExternalSelection = (event: Event) => {
      const nodeId = (event as CustomEvent<{ nodeId?: string }>).detail?.nodeId;
      if (nodeId && getGraphNode(nodeId, liveNodes)) setSelected(nodeId);
    };
    window.addEventListener("repo-mind:graph-selection", handleExternalSelection);
    return () => window.removeEventListener("repo-mind:graph-selection", handleExternalSelection);
  }, [liveNodes]);

  const selectNode = (node: GraphNode) => {
    setSelected(node.id);
    publishGraphSelection(node.id);
    onSelect?.(node);
  };

  return <div
    className={`intelligence-graph ${compact ? "is-compact" : ""} ${hovered ? "has-hover" : ""} ${className}`}
    data-stage={stageId}
    aria-label="Interactive software dependency graph"
  >
    <div className="intelligence-graph-grid" aria-hidden="true" />
    {liveNodes.length === 0 && !isLanding && (
      <div style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 5,
        color: "#A6808C",
        textAlign: "center",
        padding: "20px",
        background: "rgba(18, 17, 26, 0.75)"
      }}>
        <p style={{ margin: "0 0 6px 0", fontSize: "14px", fontWeight: 600, color: "#D6CFCB" }}>No Knowledge Graph Built Yet</p>
        <p style={{ margin: 0, fontSize: "12px", maxWidth: "340px", color: "#8E8899" }}>Ingest a local folder path or Git repository in the Repository tab to generate the real architecture graph.</p>
      </div>
    )}
    <div className="intelligence-graph-stage">
      <svg className="intelligence-graph-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <marker id={`edge-arrow-${stageId}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.5" markerHeight="3.5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" />
          </marker>
        </defs>
        {liveEdges.map((edge, index) => {
          const source = liveNodes.find((node) => node.id === edge.source);
          const target = liveNodes.find((node) => node.id === edge.target);
          if (!source || !target) return null;
          const isRelated = relatedIds.has(edge.source) && relatedIds.has(edge.target);
          const isDirect = hovered ? edge.source === hovered || edge.target === hovered : edge.source === selected || edge.target === selected;
          return <g key={edge.id} className={`intelligence-edge intelligence-edge--${edge.tone} ${isRelated ? "is-related" : ""} ${isDirect ? "is-direct" : ""}`} style={{ "--edge-delay": `${index * 65}ms` } as CSSProperties}>
            <path className="intelligence-edge-hit" d={edgePath(source, target)} />
            <path className="intelligence-edge-line" d={edgePath(source, target)} markerEnd={`url(#edge-arrow-${stageId})`} />
            {isDirect && !compact && <text x={(source.x + target.x) / 2} y={(source.y + target.y) / 2 - 2}>{edge.label}</text>}
          </g>;
        })}
      </svg>
      {liveNodes.map((node, index) => {
          const isActive = node.id === activeId;
          const showTooltip = hovered === node.id;
          const isRelated = relatedIds.has(node.id);
          const dimmed = Boolean(activeId) && !isRelated;
        return <button
          key={node.id}
          type="button"
          className={`intelligence-node intelligence-node--${node.tone} ${isActive ? "is-active" : ""} ${isRelated ? "is-related" : ""} ${dimmed ? "is-dimmed" : ""}`}
          style={{ left: `${node.x}%`, top: `${node.y}%`, "--node-delay": `${index * 55}ms` } as CSSProperties}
          aria-label={`${node.label}, ${node.detail}, ${node.metric}, evidence ${node.evidence}`}
          aria-describedby={showTooltip ? nodeTooltipId(node.id) : undefined}
          aria-pressed={selected === node.id}
          onMouseEnter={() => setHovered(node.id)}
          onMouseLeave={() => setHovered(null)}
          onFocus={() => setHovered(node.id)}
          onBlur={() => setHovered(null)}
          onClick={() => selectNode(node)}
        >
          <span className="intelligence-node-pip" aria-hidden="true" />
          <span className="intelligence-node-label">{node.label}</span>
          {!compact && <span className="intelligence-node-kind">{node.kind}</span>}
          {showTooltip && <span id={nodeTooltipId(node.id)} role="tooltip" className="intelligence-node-tooltip"><strong>{node.label}</strong><small>{node.detail} · {node.metric}</small><em>{node.evidence}</em></span>}
        </button>;
      })}
    </div>
    {showReadout && activeNode && <div className="intelligence-graph-readout"><span>{hovered ? "SELECTED COMPONENT" : "WHAT THIS PART DOES"}</span><strong>{activeNode.label}</strong><small>{activeNode.detail} · {activeNode.metric}</small><em>Location: {activeNode.evidence}</em></div>}
    {showLegend && <div className="intelligence-graph-legend"><span><i className="graph-legend-dot graph-legend-dot--structural" /> file / structure</span><span><i className="graph-legend-dot graph-legend-dot--reasoning" /> function call</span><span><i className="graph-legend-dot graph-legend-dot--evidence" /> test check</span></div>}
  </div>;
}
