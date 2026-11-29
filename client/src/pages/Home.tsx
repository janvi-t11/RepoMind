// STYLE: Signal Violet — #12111A ink canvas, #1B1926 evidence surfaces, #D6CFCB primary text, #A6808C reasoning signal, #CCB7AE warm evidence. The landing page uses the same typed graph as the workspace so every story beat is an inspectable relationship.
import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Check, ChevronRight, CircleDot, Code2, GitBranch, GitFork, Github, Orbit, Search, Sparkles, Terminal, Workflow, Zap } from "lucide-react";
import IntelligenceGraph from "@/components/IntelligenceGraph";
import { nodeHref, publishGraphSelection, workflowStages } from "@/lib/intelligence-graph";

function useScrollReveal() {
  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      revealNodes.forEach((node) => node.classList.add("is-revealed"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    revealNodes.forEach((node, index) => {
      node.style.setProperty("--reveal-delay", `${Math.min(index * 45, 220)}ms`);
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);
}

function SignalMark({ small = false }: { small?: boolean }) {
  return <span className={`signal-mark ${small ? "signal-mark--small" : ""}`} aria-hidden="true"><span /><span /><span /></span>;
}

function GraphField({ interactive = false, stageId }: { interactive?: boolean; stageId?: string }) {
  return <div className={`graph-field ${interactive ? "graph-field--interactive" : ""}`}>
    <IntelligenceGraph compact={interactive} showLegend={!interactive} showReadout={!interactive} selectedId="verify-token" stageId={stageId ?? (interactive ? "capability" : "hero")} />
  </div>;
}

function SectionKicker({ index, label }: { index: string; label: string }) {
  return <div className="section-kicker"><SignalMark small /><span>{index}</span><span className="kicker-rule" /><span>{label}</span></div>;
}

function WorkflowStory() {
  const [activeStage, setActiveStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const stage = workflowStages[activeStage];

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActiveStage((current) => (current + 1) % workflowStages.length), 3200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activateStage = (index: number) => {
    setActiveStage(index);
    publishGraphSelection(workflowStages[index].focus);
  };

  return <section id="system" className="system-section section-pad workflow-section" data-reveal onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div className="section-intro workflow-intro"><SectionKicker index="02" label="HOW Repo-Mind THINKS" /><h2>Watch the system<br /><span>assemble itself.</span></h2><p>A repository becomes useful intelligence in six visible passes. Follow the same evidence path from source to consequence, then open any layer to keep exploring.</p></div>
    <div className="workflow-story">
      <div className="workflow-stage-rail" role="tablist" aria-label="Repo-Mind intelligence workflow">
        {workflowStages.map((item, index) => <button key={item.id} type="button" role="tab" aria-selected={activeStage === index} className={`workflow-stage ${activeStage === index ? "is-active" : activeStage > index ? "is-complete" : ""}`} onClick={() => activateStage(index)}>
          <span className="workflow-stage-number">{item.number}</span><span className="workflow-stage-copy"><strong>{item.label}</strong><small>{item.output}</small></span><i aria-hidden="true" />
        </button>)}
      </div>
      <div className="workflow-viewport">
        <div className="canvas-label canvas-label--tl">EVIDENCE PATH / {stage.number} <span>{paused ? "PAUSED" : "AUTO-TRACE"}</span></div><div className="canvas-label canvas-label--br">SHARED GRAPH <span>STRUCTURE + SEMANTICS</span></div>
        <IntelligenceGraph selectedId={stage.focus} stageId={`workflow-${stage.id}`} onSelect={(node) => { const next = workflowStages.findIndex((item) => item.focus === node.id); if (next >= 0) setActiveStage(next); }} />
        <div className="workflow-stage-card" key={stage.id} role="tabpanel" aria-label={`${stage.label} stage`}><span>{stage.number} / {stage.label.toUpperCase()}</span><h3>{stage.title}</h3><p>{stage.description}</p><div><strong>{stage.output}</strong><a href={nodeHref(stage.route, stage.focus)}>Open layer <ArrowUpRight size={14} /></a></div></div>
      </div>
    </div>
    <div className="system-caption"><span className="mono">TRACE / {stage.label.toUpperCase()}</span><p>Every edge is a claim. Every claim carries the file, symbol, or path that supports it.</p><button className="icon-link" onClick={() => document.getElementById("capabilities")?.scrollIntoView({ behavior: "smooth" })}>Follow the signal <ArrowDownRight size={15} /></button></div>
  </section>;
}

export default function Home() {
  useScrollReveal();
  const [query, setQuery] = useState("");
  const status = useMemo(() => query ? "ANALYZING QUERY" : "READY FOR A REPOSITORY", [query]);
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  return <main className="site-shell">
    <nav className="top-nav">
      <a href="#top" className="brand"><SignalMark small /><span>Repo-Mind</span></a>
      <div className="nav-links"><a href="#system">Product</a><a href="#architecture">Architecture</a><a href="#capabilities">Capabilities</a><a href="#workspace">Technology</a></div>
      <div className="nav-actions"><a className="github-link" href="/repository"><GitFork size={14} /> Ingest Codebase</a><a className="launch-btn" href="/overview">Launch Repo-Mind <ArrowUpRight size={14} /></a></div>
    </nav>

    <section id="top" className="hero-section">
      <div className="hero-copy"><div className="eyebrow"><span className="status-dot" /> SYSTEM ONLINE <span className="eyebrow-divider" /> v0.9.4 / BETA</div>
        <h1>Software<br /><em>Intelligence,</em><br /><span>Mapped.</span></h1>
        <p>Understand complex codebases through AI-powered architecture, dependency and change-impact intelligence.</p>
        <div className="hero-actions"><button className="primary-btn" onClick={() => scrollTo("system")}>Explore the system <ArrowDownRight size={17} /></button><button className="text-btn" onClick={() => scrollTo("architecture")}>View architecture <ChevronRight size={16} /></button></div>
        <div className="hero-footnote"><span>01</span><span>REPOSITORY → REASONING</span><span className="footnote-line" /></div>
      </div>
      <div className="hero-visual"><GraphField /></div>
      <div className="hero-aside"><span>CODEBASE<br />OBSERVATORY</span><span>37° 46' 30.5" N<br />122° 25' 09.3" W</span></div>
    </section>

    <WorkflowStory />

    <section id="architecture" className="architecture-section section-pad" data-reveal><div className="architecture-art"><img src="/architecture-nodes.jpg" alt="RepoMind architecture nodes - One model. Many lenses." /></div><div className="architecture-copy"><SectionKicker index="03" label="THE ARCHITECTURE" /><h2>From source<br />to <span>signal.</span></h2><p>Repo-Mind combines structural analysis with semantic retrieval, then lets reasoning move through the same graph your team depends on.</p><div className="architecture-list"><div><span>01</span><strong>Parse</strong><small>AST, symbols, commits</small></div><div><span>02</span><strong>Connect</strong><small>Dependencies + intent</small></div><div><span>03</span><strong>Reason</strong><small>Evidence-backed impact</small></div></div></div></section>



    <section id="capabilities" className="capabilities-section section-pad" data-reveal><div className="capabilities-head"><SectionKicker index="04" label="CAPABILITIES" /><h2>Ask better questions<br /><span>of your system.</span></h2></div><div className="capability-grid"><div className="capability-trace"><span className="trace-label">EVIDENCE PATH / ACTIVE</span><span className="trace-node" /><span className="trace-node" /><span className="trace-node" /></div><article className="capability capability--wide"><div className="capability-meta"><span>01 / UNDERSTAND</span><Code2 size={16} /></div><h3>Ask questions about<br />your codebase.</h3><div className="query-box"><span className="prompt-mark">›</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="How does authentication work?" /><kbd>↵</kbd></div><div className="analysis-response"><span className="response-label">{status}</span><p><span className="highlight">verifyToken()</span> is called by AuthMiddleware before every protected route. It validates the JWT and passes claims downstream.</p><div className="response-tags"><span>auth/middleware.ts</span><span>4 callers</span><span>7 edges</span></div></div></article><article className="capability capability--tall"><div className="capability-meta"><span>02 / EXPLORE</span><Orbit size={16} /></div><h3>See the shape<br />of complexity.</h3><div className="mini-graph"><GraphField interactive /></div><button className="capability-link" onClick={() => scrollTo("workspace")}>Open graph explorer <ArrowUpRight size={15} /></button></article><article className="capability"><div className="capability-meta"><span>03 / PREDICT IMPACT</span><Zap size={16} /></div><h3>Trace the consequence<br />before you ship.</h3><div className="impact-stack"><span>verifyToken()</span><i>↓</i><span>AuthMiddleware</span><i>↓</i><span>Protected Routes</span><i>↓</i><span className="impact-last">Payment API</span></div><div className="impact-risk"><span>Potential impact</span><strong>HIGH</strong></div></article><article className="capability"><div className="capability-meta"><span>04 / TRACE HISTORY</span><GitBranch size={16} /></div><h3>Understand how<br />decisions evolved.</h3><div className="commit-stream"><span><b>9f4a21</b> auth: rotate token claims</span><span><b>c31de8</b> fix: protect payment route</span><span><b>72b008</b> feat: add user scopes</span></div><button className="capability-link" onClick={() => scrollTo("workspace")}>Inspect commit trail <ArrowUpRight size={15} /></button></article></div></section>

    <section id="workspace" className="workspace-section section-pad" data-reveal><div className="workspace-head"><SectionKicker index="05" label="LIVE CODE + GRAPH" /><div><h2>Code ↔ <span>context.</span></h2><p>Select a function. Watch its relationships come alive.</p></div><div className="workspace-status"><span className="status-dot" /> INDEXED 82%</div></div><div className="workspace-frame"><div className="code-pane"><div className="pane-top"><span><Terminal size={14} /> auth/middleware.ts</span><span>42–67</span></div><div className="code-lines"><div><i>42</i><span><b>function</b> verifyToken(token) {'{'}</span></div><div className="code-active"><i>43</i><span><b>return</b> jwt.verify(token, SECRET);</span></div><div><i>44</i><span>{'}'}</span></div><div className="code-gap"><i>45</i><span /></div><div><i>46</i><span><b>export default</b> verifyToken;</span></div></div><div className="code-footer"><span><CircleDot size={12} /> SYMBOL INDEXED</span><span>UTF-8 · LF · TypeScript</span></div></div><div className="graph-pane"><div className="pane-top"><span><Workflow size={14} /> knowledge graph</span><span>LIVE TRACE</span></div><GraphField interactive stageId="landing-workspace" /><div className="graph-footer"><span>11 connected nodes</span><span>24 callers</span><span>3 test surfaces</span><span className="graph-semantic"><b>MAUVE</b> reasoning · <i>BLUE</i> retrieval · <em>WARM</em> risk</span></div></div></div></section>

    <section className="closing-section section-pad" data-reveal><div className="closing-mark"><SignalMark /></div><div><SectionKicker index="06" label="THE NEXT LAYER" /><h2>Make the invisible<br /><span>legible.</span></h2><p>Start with the repository you already have. Leave with a system you can reason about.</p><button className="primary-btn" onClick={() => scrollTo("top")}>Launch Repo-Mind <ArrowUpRight size={17} /></button></div></section>
    <footer><a href="#top" className="brand"><SignalMark small /><span>Repo-Mind</span></a><span>SOFTWARE INTELLIGENCE, MAPPED.</span><span>© 2026 Repo-Mind LABS</span></footer>
  </main>;
}
