# Repo-Mind Design Direction

## Three Directions Considered

### Theme Name: Observatory Black
Very Brief Intro: A near-black engineering observatory where repository structures are treated as constellations and evidence is surfaced with restrained violet light.
Probability: 0.04

### Theme Name: Signal Violet
Very Brief Intro: A cinematic software-intelligence interface driven by signal paths, luminous graph edges, and precise editorial typography. It makes analysis feel like a composed instrument rather than a dashboard.
Probability: 0.08

### Theme Name: Mineral Console
Very Brief Intro: A tactile graphite-and-ink workspace with cool mineral accents, quiet density, and the visual language of specialist developer hardware.
Probability: 0.02

## Selected Direction: Signal Violet

### Design Movement
Contemporary cinematic systems design: a blend of Swiss editorial typography, observatory instrumentation, and high-end developer tooling. The interface should feel like a living analysis instrument, not a collection of SaaS cards.

### Core Principles
1. **Make the graph the hero.** Relationships, signals, and evidence are the primary visual vocabulary.
2. **Use light as information.** Violet marks active reasoning, cyan marks retrieval, and blue marks corroborating structure; glows are sparse and purposeful.
3. **Compose with tension.** Use asymmetrical frames, large negative space, and offset technical labels instead of centered card grids.
4. **Earn density.** Every tiny metadata line, edge, and status marker should explain how Repo-Mind thinks.

### Color Philosophy
The base is almost-black ink (#030305) to create the feeling of looking into a deep analytical field. Deep violet surfaces (#0B0912, #14101F) provide containment without turning into glassmorphism. Electric violet is the ownable signal color: it indicates the system is actively reasoning. Cyan and blue are used only as secondary evidence signals, keeping the interface intelligent rather than neon.

### Layout Paradigm
A vertical field guide: full-bleed graph canvases alternate with narrow editorial text rails, split-screen code/graph studies, and offset diagnostic panels. The landing page uses a fixed left product marker and a content spine that drifts between wide and narrow compositions. The app view uses a persistent rail and a large, breathing canvas.

### Signature Elements
- Fine violet signal traces with traveling particles along meaningful edges.
- Tiny uppercase coordinate labels and monospace metadata that frame major sections.
- A recurring hexagonal-node mark, used in the logo, graph nodes, badges, and loading states.

### Interaction Philosophy
Interactions should reveal causality. Hovering or selecting a node brightens its connected neighborhood while dimming unrelated structure. Buttons respond with a small physical press and a directional light shift. No interaction should feel decorative: each one should expose more evidence, context, or system state.

### Animation
Use restrained drift on graph nodes (6–14px over 8–16 seconds), 1.8–3.5 second signal loops along selected edges, and 180–260ms transitions for hover/focus states. Entrance sequences should progress in a readable order—repository, analysis, graph, retrieval, reasoning, impact—with 50–70ms staggered reveals. Respect prefers-reduced-motion by freezing drift and signal travel while retaining visible active states.

### Typography System
Use Space Grotesk for display and interface headings, IBM Plex Sans for body copy, and JetBrains Mono for all code, metadata, coordinates, and graph labels. Display headings are tight, heavy, and sentence-cased. Section labels are 10–11px uppercase with 0.18em tracking. Body copy is 15–18px with generous line-height. Monospace evidence is 11–12px and never used for long prose.

### Brand Essence
Repo-Mind maps software relationships into evidence-backed engineering intelligence for teams navigating complex repositories. Personality: **precise, lucid, quietly formidable**.

### Brand Voice
Headlines sound declarative and observant. CTAs are invitations into a system, not generic conversion language. Microcopy is terse, specific, and evidence-aware.

Example lines:
- “Your repository is already a system. See its shape.”
- “Trace the consequence before you ship the change.”

### Wordmark & Logo
The wordmark is a custom spaced uppercase wordmark with a cut-through X, paired with a bold hexagonal signal mark: three offset chevrons converge into a central violet aperture. The symbol must work without text and remain legible at favicon scale.

### Signature Brand Color
**Signal Violet — #8B5CF6.** It is the color of active reasoning: not a decorative purple, but a visible state transition from structure into insight.

## Style Decisions

The capabilities field uses a visible evidence path rather than relying on card boundaries alone. The hexagonal chevron aperture now appears in every section marker and remains the primary recurring brand device. Color semantics are fixed across graph telemetry: **violet = active reasoning**, **cyan = retrieval**, and **blue = structural corroboration**. Later sections retain off-axis rails, system traces, and diagnostic metadata to avoid collapsing into a conventional centered SaaS layout.

## Palette Revision — Soft Lavender

The visual system now uses **#22223B** as the deep anchor. Supporting tones are derived from the supplied HSB values: **#494D69** (232°, 30%, 41%) for cool structure, **#998B97** (309°, 9%, 60%) for muted mauve telemetry, **#C9ADA7** (11°, 17%, 79%) for the primary soft-lavender/mauve accent, and **#F2E9E4** (21°, 6%, 95%) for warm cream text and highlights. Violet, cyan, and magenta no longer act as separate neon accents; they resolve into this quieter tonal family.

## Palette Revision — Muted Mauve

The latest palette replaces the previous lavender system with **#565264** as the cool structural tone, **#A6808C** as the main mauve accent, **#706677** for secondary text and telemetry, **#CCB7AE** for warm contrast, and **#D6CFCB** for primary text and highlights. The background is intentionally darker than the palette at **#12111A**, with deep surfaces around **#1B1926** so light text remains the dominant readable layer.

## Multi-page Style Decisions

The application suite uses the muted mauve palette as its final color language: #A6808C marks active reasoning, #CCB7AE marks warm evidence and highlight, and #565264/#706677 carry structure and telemetry. Violet, cyan, and blue neon semantics remain retired unless deliberately reintroduced.

Every workspace route repeats the Repo-Mind hexagonal chevron aperture in the global shell and within the page content. Each primary screen includes a relationship-first visualization—graph field, trace path, dependency chain, blast-radius route, commit-to-component link, or evidence packet trail—before relying on tables or cards. Layouts should alternate wide graph canvases, narrow diagnostic rails, and offset evidence panels rather than repeating a centered dashboard grid.


## Style Decisions — Graph Intelligence Revision

The workspace now defaults to a dark ink analytical environment near #12111A with deep #1B1926 evidence surfaces and warm-cream primary text. Pale surfaces are reserved for deliberate illuminated artifacts rather than the global canvas. Every primary exploration screen keeps a dominant relationship visualization in view, with active paths, edge semantics, node context, and selected evidence treated as first-class state. The Repo-Mind aperture remains the functional glyph for identity, graph nodes, and evidence markers; mauve is reserved for active reasoning, causal focus, and risk signals while structure and telemetry stay quieter.


## Theme Restoration — User Priority

The final visual environment is restored to the user-approved light minimal palette: warm off-white #F7F4F2 canvas, pale evidence surfaces #F0EBEA and #FBF9F8, deep plum #211D3D text, #A6808C mauve reasoning signal, #CCB7AE warm evidence, and #565264/#706677 structural telemetry. The graph model, edge motion, relationship highlighting, tooltips, and cross-route selection remain dark-independent behaviors and must be preserved across future visual revisions.
