/* ==========================================================================
   RAG Visual Atlas — Dynamic Inline SVG Architecture Renderers
   Each paradigm has a distinct visual diagram highlighting active steps.
   ========================================================================== */

window.RAG_DIAGRAMS = (function () {
  function defs(accent) {
    return `
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--svg-arrow)"/>
        </marker>
        <marker id="arr-acc" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${accent}"/>
        </marker>
        <marker id="arr-ok" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#10b981"/>
        </marker>
        <marker id="arr-warn" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#f59e0b"/>
        </marker>
        <marker id="arr-bad" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#ef4444"/>
        </marker>
        <filter id="glow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${accent}" flood-opacity="0.35"/>
        </filter>
      </defs>
    `;
  }

  function renderLines(cx, startY, lines, lineHeight, fontSize, fontWeight, fill) {
    return lines
      .map((line, i) =>
        `<text x="${cx}" y="${startY + i * lineHeight}" text-anchor="middle" font-size="${fontSize}" font-weight="${fontWeight}" fill="${fill}">${line}</text>`
      )
      .join("");
  }

  function box(x, y, w, h, title, sub, opts = {}) {
    const active = opts.active;
    const accent = opts.accent || "#2563eb";
    const fill = active ? "var(--svg-node-active)" : (opts.fill || "var(--svg-node)");
    const stroke = active ? accent : (opts.stroke || "var(--svg-border)");
    const sw = active ? 2.4 : 1.3;
    const filter = active ? `filter="url(#glow)"` : "";
    const rx = opts.rx ?? 12;

    const titleLines = String(title || "").split("\n");
    const subLines = sub ? String(sub).split("\n") : [];
    const titleLH = 15;
    const subLH = 13.5;
    const totalH = titleLines.length * titleLH + (subLines.length ? 4 + subLines.length * subLH : 0);
    const startY = opts.topAlign
      ? y + 24
      : y + (h - totalH) / 2 + 12;

    const cx = x + w / 2;
    const titleMarkup = renderLines(cx, startY, titleLines, titleLH, 12.5, 700, "var(--svg-text)");
    const subStartY = startY + titleLines.length * titleLH + 3;
    const subMarkup = subLines.length
      ? renderLines(cx, subStartY, subLines, subLH, 10.5, 500, "var(--svg-muted)")
      : "";

    const tag = opts.badge
      ? `<rect x="${x + w - 62}" y="${y - 9}" width="58" height="18" rx="9" fill="${accent}"/>
         <text x="${x + w - 33}" y="${y + 3}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">${opts.badge}</text>`
      : "";

    return `
      <g class="svg-node ${active ? "is-active" : ""}" ${filter}>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
        ${titleMarkup}
        ${subMarkup}
        ${tag}
      </g>
    `;
  }

  function pill(x, y, w, h, text, bg, color) {
    return `
      <g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}" stroke="${color}" stroke-opacity="0.35"/>
        <text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${color}">${text}</text>
      </g>
    `;
  }

  function edge(x1, y1, x2, y2, opts = {}) {
    const stroke = opts.color || (opts.active ? opts.accent : "var(--svg-arrow)");
    const marker = opts.marker || (opts.active ? "url(#arr-acc)" : "url(#arr)");
    const dash = opts.dashed ? `stroke-dasharray="5 4"` : "";
    const anim = opts.active ? `class="svg-flow-line"` : "";
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${opts.active ? 2.2 : 1.5}" ${dash} ${anim} marker-end="${marker}"/>`;
  }

  function pathEdge(d, opts = {}) {
    const stroke = opts.color || (opts.active ? opts.accent : "var(--svg-arrow)");
    const marker = opts.marker || (opts.active ? "url(#arr-acc)" : "url(#arr)");
    const dash = opts.dashed ? `stroke-dasharray="5 4"` : "";
    const anim = opts.active ? `class="svg-flow-line"` : "";
    return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${opts.active ? 2.2 : 1.5}" ${dash} ${anim} marker-end="${marker}"/>`;
  }

  function render(type, activeStep, accent) {
    const a = accent || "#2563eb";
    const s = activeStep;

    if (type === "naive") {
      return `
        <svg viewBox="0 0 820 250" class="arch-svg" aria-label="Naive RAG Architecture">
          ${defs(a)}
          <text x="20" y="24" font-size="11" font-weight="700" fill="var(--svg-muted)">OFFLINE INDEXING (STATIC)</text>
          ${box(20, 36, 170, 50, "Fixed Chunker", "500-char blind split", { fill: "var(--svg-subtle)" })}
          ${edge(190, 61, 240, 61)}
          ${box(245, 36, 175, 50, "Flat Vector DB", "Single vector / chunk", { fill: "var(--svg-subtle)" })}
          ${pill(440, 47, 255, 26, "⚠ Orphans C1b & blurs exact SKUs", "rgba(239,68,68,0.1)", "#ef4444")}

          <line x1="20" y1="106" x2="800" y2="106" stroke="var(--svg-border)" stroke-dasharray="4 4"/>
          <text x="20" y="128" font-size="11" font-weight="700" fill="var(--svg-muted)">ONLINE LINEAR PIPELINE (NO REWRITE, NO RERANK, NO CHECK)</text>

          ${box(20, 146, 150, 70, "1. Raw Query", "Passed verbatim", { active: s === 0, accent: a })}
          ${edge(170, 181, 222, 181, { active: s === 1, accent: a })}
          ${box(225, 146, 165, 70, "2. Bi-Encoder", "1 Dense Vector", { active: s === 1, accent: a })}
          ${edge(390, 181, 442, 181, { active: s === 2, accent: a })}
          ${box(445, 146, 165, 70, "3. Top-K Cosine", "Single pass K=2", { active: s === 2, accent: a })}
          ${edge(610, 181, 662, 181, { active: s === 3, accent: a })}
          ${box(665, 146, 135, 70, "4. Blind LLM", "Stuffs raw Top-K", { active: s === 3, accent: a })}
          ${pathEdge("M 332 86 L 332 118 L 527 118 L 527 142", { dashed: true, active: s === 2, accent: a })}
        </svg>
      `;
    }

    if (type === "hybrid") {
      return `
        <svg viewBox="0 0 820 265" class="arch-svg" aria-label="Hybrid RAG + Rerank Architecture">
          ${defs(a)}
          ${box(20, 96, 135, 70, "1. Query", "Dual dispatch", { active: s === 0, accent: a })}
          ${pathEdge("M 155 115 C 190 115, 190 60, 225 60", { active: s >= 0, accent: a })}
          ${pathEdge("M 155 148 C 190 148, 190 202, 225 202", { active: s >= 0, accent: a })}

          ${box(230, 26, 185, 68, "Dense Vector Search", "Meaning & paraphrases", { active: s === 0 || s === 1, accent: a, badge: "SEMANTIC" })}
          ${box(230, 168, 185, 68, "Sparse BM25 Search", "Exact 'ERR-409', 'NS-26B'", { active: s === 0 || s === 1, accent: a, badge: "LEXICAL" })}

          ${pathEdge("M 415 60 C 440 60, 440 115, 465 115", { active: s === 1, accent: a })}
          ${pathEdge("M 415 202 C 440 202, 440 148, 465 148", { active: s === 1, accent: a })}

          ${box(470, 96, 135, 70, "2. RRF Fusion", "Σ 1 / (k + rank)", { active: s === 1, accent: a })}
          ${edge(605, 131, 638, 131, { active: s === 2, accent: a })}
          ${box(642, 34, 158, 76, "3. Cross-Encoder", "Top-20 -> Top-3", { active: s === 2, accent: a, badge: "RERANK" })}
          ${edge(721, 110, 721, 160, { active: s === 3, accent: a })}
          ${box(642, 164, 158, 70, "4. Grounded LLM", "Clean Top-3 context", { active: s === 3, accent: a })}
          ${pill(230, 118, 185, 26, "No score scale mismatch!", "rgba(37,99,235,0.1)", a)}
        </svg>
      `;
    }

    if (type === "hyde") {
      return `
        <svg viewBox="0 0 820 260" class="arch-svg" aria-label="HyDE and Query Transformation Architecture">
          ${defs(a)}
          ${box(20, 92, 135, 72, "1. Short Query", "Casual / vague input", { active: s === 0, accent: a })}
          ${edge(155, 128, 200, 128, { active: s === 1, accent: a })}
          ${box(204, 34, 200, 78, "2. HyDE Draft LLM", "Generates hypothetical\nanswer passage", { active: s === 1, accent: a, badge: "DRAFT" })}
          ${box(204, 156, 200, 68, "Multi-Query Rewrite", "3–4 focused sub-queries", { active: s === 1, accent: a, fill: "var(--svg-subtle)" })}
          ${pathEdge("M 155 142 C 180 142, 180 190, 200 190", { dashed: true })}

          ${edge(404, 73, 454, 110, { active: s === 2, accent: a })}
          ${edge(404, 190, 454, 146, { dashed: true, active: s === 2, accent: a })}

          ${box(458, 92, 158, 74, "3. Vector Lookup", "Answer-style matches", { active: s === 2, accent: a })}
          ${edge(616, 128, 656, 128, { active: s === 3, accent: a })}
          ${box(660, 92, 140, 74, "4. Final LLM", "Uses REAL chunks only", { active: s === 3, accent: a })}
          ${pill(440, 192, 345, 28, "✓ Hypothetical text is discarded before final answer!", "rgba(16,185,129,0.12)", "#10b981")}
        </svg>
      `;
    }

    if (type === "contextual") {
      return `
        <svg viewBox="0 0 820 265" class="arch-svg" aria-label="Contextual Retrieval and Late Chunking">
          ${defs(a)}
          <text x="20" y="24" font-size="11" font-weight="700" fill="#ef4444">NAIVE CHUNKING (LOSES HEADER)</text>
          ${box(20, 34, 215, 48, "Chunk C1b (Orphan)", "'If valve displays ERR-409...'", { stroke: "#ef4444" })}
          ${pill(250, 45, 195, 26, "✗ Missing 'Espresso X2'!", "rgba(239,68,68,0.12)", "#ef4444")}

          <line x1="20" y1="98" x2="800" y2="98" stroke="var(--svg-border)" stroke-dasharray="4 4"/>
          <text x="20" y="118" font-size="11" font-weight="700" fill="#0d9488">3 MODERN CONTEXT-PRESERVING SOLUTIONS</text>

          ${box(20, 134, 175, 96, "1. Full-Doc Reader", "Reads entire manual.md", { active: s === 0, accent: a })}
          ${edge(195, 182, 230, 182, { active: s === 1, accent: a })}
          ${box(234, 130, 206, 104, "2. Context Enricher", "Prepends [Espresso X2]\nor Late-Embeds whole doc", { active: s === 1, accent: a, badge: "ENRICH" })}
          ${edge(440, 182, 474, 182, { active: s === 2, accent: a })}
          ${box(478, 134, 160, 96, "3. Child -> Parent", "Match C1b,\nreturn C1a + C1b", { active: s === 2, accent: a })}
          ${edge(638, 182, 672, 182, { active: s === 3, accent: a })}
          ${box(676, 134, 126, 96, "4. Clean LLM", "Zero orphan bugs", { active: s === 3, accent: a })}
        </svg>
      `;
    }

    if (type === "adaptive") {
      return `
        <svg viewBox="0 0 820 265" class="arch-svg" aria-label="Modular and Adaptive RAG Router">
          ${defs(a)}
          ${box(20, 96, 125, 70, "1. Query", "Any difficulty", { active: s === 0, accent: a })}
          ${edge(145, 131, 188, 131, { active: s === 1, accent: a })}
          ${box(192, 86, 155, 90, "2. Complexity\nRouter", "Classify intent & hops", { active: s === 1, accent: a, badge: "ROUTE" })}

          ${pathEdge("M 347 104 C 385 104, 385 48, 420 48", { active: s >= 1, color: "#10b981", marker: "url(#arr-ok)" })}
          ${edge(347, 131, 420, 131, { active: s >= 1, accent: a })}
          ${pathEdge("M 347 158 C 385 158, 385 214, 420 214", { active: s >= 1, color: "#ec4899", marker: "url(#arr-acc)" })}

          ${box(424, 18, 200, 56, "Route A: L1 Cache / Direct", "Static Q6 (<50ms)", { active: s === 2, accent: "#10b981" })}
          ${box(424, 102, 200, 58, "Route B: Hybrid + Rerank", "Single-hop Q1 (~350ms)", { active: s === 2, accent: a })}
          ${box(424, 186, 200, 58, "Route C: Graph / Agentic", "Multi-hop Q2 (~1.5s)", { active: s === 2, accent: "#ec4899" })}

          ${pathEdge("M 624 46 C 646 46, 646 112, 666 112", { active: s === 3, accent: a })}
          ${edge(624, 131, 666, 131, { active: s === 3, accent: a })}
          ${pathEdge("M 624 215 C 646 215, 646 150, 666 150", { active: s === 3, accent: a })}

          ${box(670, 92, 132, 78, "4. Right-Sized\nAnswer", "Best cost/accuracy", { active: s === 3, accent: a })}
        </svg>
      `;
    }

    if (type === "crag") {
      return `
        <svg viewBox="0 0 820 265" class="arch-svg" aria-label="Corrective RAG (CRAG) Architecture">
          ${defs(a)}
          ${box(20, 94, 145, 74, "1. Vector DB", "Initial Top-K fetch", { active: s === 0, accent: a })}
          ${edge(165, 131, 205, 131, { active: s === 1, accent: a })}
          ${box(210, 84, 165, 94, "2. Retrieval\nEvaluator", "Grades docs pre-LLM", { active: s === 1, accent: a, badge: "GATE" })}

          ${pathEdge("M 375 104 C 410 104, 410 48, 445 48", { color: "#10b981", marker: "url(#arr-ok)", active: s === 2 })}
          ${edge(375, 131, 445, 131, { color: "#f59e0b", marker: "url(#arr-warn)", active: s === 2 })}
          ${pathEdge("M 375 158 C 410 158, 410 214, 445 214", { color: "#ef4444", marker: "url(#arr-bad)", active: s === 2 })}

          ${box(450, 18, 188, 56, "CORRECT -> Strip Noise", "Decompose & keep facts", { active: s === 2, accent: "#10b981", stroke: "#10b981" })}
          ${box(450, 102, 188, 58, "AMBIGUOUS -> Blend", "Refined DB + Web snippet", { active: s === 2, accent: "#f59e0b", stroke: "#f59e0b" })}
          ${box(450, 186, 188, 58, "INCORRECT -> Web Search", "Discard DB! (Nails Q3)", { active: s === 2, accent: "#ef4444", stroke: "#ef4444" })}

          ${pathEdge("M 638 46 C 656 46, 656 112, 672 112", { active: s === 3, accent: a })}
          ${edge(638, 131, 672, 131, { active: s === 3, accent: a })}
          ${pathEdge("M 638 215 C 656 215, 656 150, 672 150", { active: s === 3, accent: a })}
          ${box(676, 92, 126, 78, "4. Clean LLM", "Zero bad context", { active: s === 3, accent: a })}
        </svg>
      `;
    }

    if (type === "selfrag") {
      return `
        <svg viewBox="0 0 820 260" class="arch-svg" aria-label="Self-RAG Reflective Architecture">
          ${defs(a)}
          ${box(20, 88, 145, 78, "1. [Retrieve?]", "Does LLM need DB?", { active: s === 0, accent: a, badge: "TOKEN 1" })}
          ${edge(165, 127, 206, 127, { active: s === 1, accent: a })}
          ${box(210, 88, 165, 78, "2. [IsRel] Filter", "Grade each chunk", { active: s === 1, accent: a, badge: "TOKEN 2" })}
          ${edge(375, 127, 416, 127, { active: s === 2, accent: a })}
          ${box(420, 88, 175, 78, "3. [IsSup] Audit", "Verify every claim!", { active: s === 2, accent: a, badge: "TOKEN 3" })}
          ${edge(595, 127, 636, 127, { active: s === 3, accent: a })}
          ${box(640, 88, 160, 78, "4. [IsUse] Pick", "Best grounded beam", { active: s === 3, accent: a, badge: "TOKEN 4" })}

          ${pathEdge("M 507 166 C 507 224, 292 224, 292 170", { dashed: true, color: "#eab308", marker: "url(#arr-warn)" })}
          ${pill(278, 212, 260, 26, "↺ Reject & abstain if [IsSup: No Support]", "rgba(234,179,8,0.12)", "#ca8a04")}
          ${pill(20, 24, 340, 26, "Inline self-reflection inside the generator itself", "rgba(234,179,8,0.1)", "#ca8a04")}
        </svg>
      `;
    }

    if (type === "graphrag") {
      return `
        <svg viewBox="0 0 820 270" class="arch-svg" aria-label="GraphRAG Knowledge Graph Traversal">
          ${defs(a)}
          <rect x="18" y="18" width="535" height="234" rx="16" fill="rgba(139,92,246,0.06)" stroke="${s === 1 ? a : "rgba(139,92,246,0.35)"}" stroke-width="${s === 1 ? 2.4 : 1.3}" stroke-dasharray="6 4"/>
          <text x="34" y="40" font-size="11" font-weight="700" fill="${a}">COMMUNITY C0: HARDWARE, SEALS &amp; RECALL (LEIDEN CLUSTER)</text>

          ${box(34, 72, 118, 56, "Espresso X2", "ERR-409", { active: s === 0 || s === 2, accent: a, rx: 24 })}
          ${edge(152, 100, 198, 100, { active: s === 2, accent: a })}
          <text x="175" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="${a}">USES</text>

          ${box(202, 72, 118, 56, "Copper Seals", "DOC-1 & DOC-2", { active: s === 0 || s === 2, accent: a, rx: 24 })}
          ${edge(320, 100, 374, 100, { active: s === 2, accent: a })}
          <text x="347" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="${a}">SUPPLIER</text>

          ${box(378, 72, 152, 56, "NordicSeal AB", "Batch NS-26B", { active: s === 0 || s === 2, accent: a, rx: 24 })}
          ${edge(454, 128, 454, 174, { active: s === 2, accent: a })}
          <text x="502" y="156" text-anchor="middle" font-size="9.5" font-weight="700" fill="#ef4444">RECALLED -></text>

          ${box(378, 178, 152, 56, "TitanSeal-9", "140°C / Approved", { active: s === 2 || s === 3, accent: "#10b981", stroke: "#10b981", rx: 24 })}

          ${box(34, 176, 305, 58, "Dual-Level / PPR Engine", "LightRAG (Entity+Theme) · HippoRAG PageRank", { active: s === 1, accent: a, fill: "var(--svg-subtle)" })}

          ${pathEdge("M 530 206 C 565 206, 565 135, 594 135", { active: s === 3, accent: a })}
          ${pathEdge("M 553 60 C 575 60, 575 115, 594 115", { dashed: true, active: s === 1 || s === 3, accent: a })}
          ${box(598, 74, 204, 116, "4. Graph Synthesis", "Local Hop (Q2)\nOR Global Map-Reduce (Q5)", { active: s === 3, accent: a, badge: "3-HOP" })}
        </svg>
      `;
    }

    if (type === "raptor") {
      return `
        <svg viewBox="0 0 820 265" class="arch-svg" aria-label="RAPTOR Hierarchical Tree RAG">
          ${defs(a)}
          ${box(205, 18, 275, 52, "L2 · Corpus Root Summary", "Global Reliability Overview (Nails Q5!)", { active: s === 2 || s === 3, accent: a, badge: "ROOT" })}

          ${edge(280, 70, 185, 108, { active: s >= 1, accent: a })}
          ${edge(400, 70, 480, 108, { active: s >= 1, accent: a })}

          ${box(60, 110, 240, 52, "L1 · Seals & Recall Cluster", "Copper wear -> NordicSeal -> TitanSeal", { active: s === 1 || s === 2, accent: a })}
          ${box(360, 110, 240, 52, "L1 · Descaling & Warranty", "Citric acid OK vs Vinegar voids", { active: s === 1 || s === 2, accent: a })}

          ${edge(130, 162, 75, 196, { active: s === 0, accent: a })}
          ${edge(225, 162, 235, 196, { active: s === 0, accent: a })}
          ${edge(430, 162, 415, 196, { active: s === 0, accent: a })}
          ${edge(535, 162, 565, 196, { active: s === 0, accent: a })}

          ${box(22, 198, 125, 48, "L0: C1b (ERR)", "Leaf detail", { active: s === 0 || s === 3, accent: a })}
          ${box(165, 198, 145, 48, "L0: C2a & C3a", "Supplier & recall", { active: s === 0, accent: a })}
          ${box(330, 198, 145, 48, "L0: C4a (Policy)", "Warranty text", { active: s === 0, accent: a })}
          ${box(495, 198, 130, 48, "L0: C6a–c Logs", "Field tickets", { active: s === 0, accent: a })}

          ${box(646, 76, 156, 124, "Collapsed Tree\nRetriever", "Scans L0 + L1 + L2\nin one index!", { active: s === 3, accent: a, badge: "SEARCH" })}
          ${pathEdge("M 480 44 L 642 108", { dashed: true, active: s === 3, accent: a })}
          ${pathEdge("M 600 136 L 642 136", { dashed: true, active: s === 3, accent: a })}
        </svg>
      `;
    }

    if (type === "agentic") {
      return `
        <svg viewBox="0 0 820 265" class="arch-svg" aria-label="Agentic RAG and Search-R1 MCP Loop">
          ${defs(a)}
          ${box(18, 92, 162, 82, "1. THINK (RL Policy)", "Search-R1 / GRPO\nPlan next sub-query", { active: s === 0, accent: a, badge: "BRAIN" })}
          ${edge(180, 133, 224, 133, { active: s === 1, accent: a })}

          ${box(228, 30, 188, 76, "2. MCP Tool Router", "search_docs / web / VLM", { active: s === 1, accent: a, badge: "MCP" })}
          ${box(228, 158, 188, 76, "3. Stack Memory", "Stores C1b -> C2a -> C3a", { active: s === 2, accent: a, badge: "STATE" })}

          ${edge(322, 106, 322, 154, { active: s === 1 || s === 2, accent: a })}
          ${pathEdge("M 228 196 C 145 196, 100 196, 98 176", { dashed: true, active: s === 2, accent: a })}
          <text x="148" y="218" text-anchor="middle" font-size="10" font-weight="700" fill="${a}">↺ Loop until gap = 0</text>

          ${edge(416, 68, 464, 52, { active: s === 1, accent: a })}
          ${edge(416, 68, 464, 114, { active: s === 1, accent: a })}
          ${edge(416, 68, 464, 176, { active: s === 1, accent: a })}

          ${box(468, 24, 144, 46, "Hybrid Vector DB", "Internal docs", { fill: "var(--svg-subtle)" })}
          ${box(468, 86, 144, 46, "Live Web Search", "External facts (Q3)", { fill: "var(--svg-subtle)" })}
          ${box(468, 148, 144, 46, "PDF Vision / SQL", "Charts & rows (Q4)", { fill: "var(--svg-subtle)" })}

          ${pathEdge("M 416 196 C 625 235, 650 185, 656 162", { active: s === 3, accent: a })}
          ${box(642, 74, 160, 86, "4. Stop & Verify", "RL Stop Gate ->\nCited Synthesis", { active: s === 3, accent: a, badge: "DONE" })}
        </svg>
      `;
    }

    if (type === "multimodal") {
      return `
        <svg viewBox="0 0 820 265" class="arch-svg" aria-label="Multimodal ColPali RAG Architecture">
          ${defs(a)}
          ${box(18, 44, 164, 158, "1. Raw PDF Page", "DOC-5 (Zero OCR!)", { active: s === 0, accent: a, badge: "IMAGE", topAlign: true })}
          <!-- Mini bar chart neatly positioned in lower half of Box 1 -->
          <line x1="36" y1="184" x2="164" y2="184" stroke="var(--svg-border)" stroke-width="1.2"/>
          <rect x="46" y="152" width="24" height="32" rx="3" fill="rgba(148,163,184,0.55)"/>
          <rect x="86" y="140" width="24" height="44" rx="3" fill="rgba(245,158,11,0.65)"/>
          <rect x="126" y="118" width="24" height="66" rx="3" fill="${a}"/>

          ${edge(182, 123, 220, 123, { active: s === 1, accent: a })}

          ${box(224, 48, 184, 150, "2. VLM Grid Patches", "ColPali splits page\ninto spatial vectors", { active: s === 1, accent: a, badge: "PATCHES" })}
          ${edge(408, 123, 444, 123, { active: s === 2, accent: a })}

          ${box(448, 48, 180, 150, "3. MaxSim Matrix", "Query '130°C' matches\n'140°C / $38' patch", { active: s === 2, accent: a, badge: "LATE INT." })}
          ${edge(628, 123, 658, 123, { active: s === 3, accent: a })}

          ${box(662, 66, 144, 114, "4. VLM Reader", "Reads chart directly:\nTitanSeal-9 ($38)", { active: s === 3, accent: a })}
          ${pill(226, 222, 370, 26, "✓ Preserves charts, schematics & tables without OCR scramble", "rgba(249,115,22,0.12)", a)}
        </svg>
      `;
    }

    // Default: cag
    return `
      <svg viewBox="0 0 820 265" class="arch-svg" aria-label="CAG Tiered Memory and Speculative RAG">
        ${defs(a)}
        ${box(18, 84, 155, 90, "1. Preload / Route", "Freeze DOC-4 KV\nor route live query", { active: s === 0 || s === 1, accent: a })}
        ${pathEdge("M 173 110 C 208 110, 208 56, 245 56", { active: s === 1 || s === 3, color: "#06b6d4", marker: "url(#arr-acc)" })}
        ${pathEdge("M 173 150 C 208 150, 208 198, 245 198", { active: s === 1 || s === 2, accent: a })}

        ${box(250, 20, 250, 76, "L1 · CAG KV-Cache (Static)", "Zero search! <40ms hit (Q6)", { active: s === 0 || s === 3, accent: "#06b6d4", badge: "<40ms" })}
        ${box(250, 158, 250, 82, "L2 · Dynamic RAG + Drafts", "Speculative Draft / MemoRAG", { active: s === 2, accent: a, badge: "DYNAMIC" })}

        ${pathEdge("M 500 58 C 548 58, 548 112, 586 112", { active: s === 3, color: "#06b6d4", marker: "url(#arr-acc)" })}
        ${pathEdge("M 500 199 C 548 199, 548 148, 586 148", { active: s === 2 || s === 3, accent: a })}

        ${box(590, 80, 212, 100, "4. Tiered Output", "Instant cached rules +\nverified dynamic answers", { active: s === 3, accent: a, badge: "2026 STD" })}
        ${pill(250, 114, 250, 26, "Tiered Memory = L1 Speed + L2 Scale", "rgba(6,182,212,0.12)", "#0891b2")}
      </svg>
    `;
  }

  return { render };
})();
