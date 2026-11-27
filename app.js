/* ==========================================================================
   RAG Visual Atlas — Interactive Controller
   ========================================================================== */

(function () {
  const D = window.RAG_DATA;
  const DIAGRAMS = window.RAG_DIAGRAMS;

  const state = {
    theme: "light",
    introMode: "metaphor",
    datasetQueryId: "Q2",
    explorerParadigmId: "naive",
    explorerQueryId: "Q2",
    explorerStep: 0,
    playTimer: null,
    showdownQueryId: "Q2",
    showdownCols: ["naive", "hybrid", "graphrag", "agentic"],
    matrixFilter: "all",
    roadmapDone: {}
  };

  try {
    const saved = localStorage.getItem("rag_atlas_roadmap");
    if (saved) state.roadmapDone = JSON.parse(saved);
  } catch (e) {}

  /* ------------------------------------------------------------------------
     Theme Toggle
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById("theme-toggle");
  function applyTheme() {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    themeBtn.textContent = state.theme === "dark" ? "☀ Light Mode" : "☾ Dark Mode";
  }
  themeBtn.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    applyTheme();
  });

  /* ------------------------------------------------------------------------
     Section 1: Intro Visual Box (Metaphor vs 2-Half Pipeline)
     ------------------------------------------------------------------------ */
  function renderIntroVisual() {
    const box = document.getElementById("intro-visual-box");
    if (state.introMode === "metaphor") {
      box.innerHTML = `
        <div style="display:grid;gap:12px;">
          <div class="card-subtle" style="border-left:4px solid var(--danger);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <strong style="font-size:13px;">Without RAG — Closed-Book Exam</strong>
              <span class="pill pill-fail">Frozen Weights</span>
            </div>
            <ul class="clean-list" style="margin-top:4px;font-size:13px;">
              <li>Model relies strictly on memorized training data (stale &amp; generic).</li>
              <li>Has zero access to NovaBrew's private <strong>ERR-409</strong> manual or Oct 2026 recall.</li>
              <li>When uncertain, it confidently guesses ("hallucinates").</li>
            </ul>
          </div>
          <div class="card-subtle" style="border-left:4px solid var(--success);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <strong style="font-size:13px;">With RAG — Open-Book Research Desk</strong>
              <span class="pill pill-pass">Grounded + Cited</span>
            </div>
            <ul class="clean-list" style="margin-top:4px;font-size:13px;">
              <li>Retriever pulls exact live snippets (or traverses a Graph / KV-Cache) first.</li>
              <li>Verifier gates block irrelevant noise before the LLM writes a word.</li>
              <li><strong>The Catch:</strong> A sloppy researcher (Naive RAG) hands the writer the wrong page!</li>
            </ul>
          </div>
        </div>
      `;
    } else {
      box.innerHTML = `
        <svg viewBox="0 0 460 235" style="width:100%;height:auto;display:block;" aria-label="Offline and Online RAG Halves">
          <defs>
            <marker id="intro-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--svg-arrow)"/>
            </marker>
          </defs>
          <text x="10" y="18" font-size="10.5" font-weight="800" fill="var(--primary)">HALF 1 · OFFLINE INDEXING (PREPARE MEMORY)</text>
          <rect x="10" y="28" width="96" height="48" rx="9" fill="var(--svg-node)" stroke="var(--svg-border)"/>
          <text x="58" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--svg-text)">Raw Docs</text>
          <text x="58" y="65" text-anchor="middle" font-size="9.5" fill="var(--svg-muted)">PDF / MD / SQL</text>
          <line x1="106" y1="52" x2="128" y2="52" stroke="var(--svg-arrow)" stroke-width="1.5" marker-end="url(#intro-arr)"/>

          <rect x="132" y="28" width="102" height="48" rx="9" fill="var(--svg-node)" stroke="var(--svg-border)"/>
          <text x="183" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--svg-text)">Chunk / Enrich</text>
          <text x="183" y="65" text-anchor="middle" font-size="9.5" fill="var(--svg-muted)">Context / Graph</text>
          <line x1="234" y1="52" x2="256" y2="52" stroke="var(--svg-arrow)" stroke-width="1.5" marker-end="url(#intro-arr)"/>

          <rect x="260" y="28" width="190" height="48" rx="9" fill="var(--svg-node-active)" stroke="var(--primary)"/>
          <text x="355" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--svg-text)">Knowledge Store</text>
          <text x="355" y="65" text-anchor="middle" font-size="9.5" fill="var(--svg-muted)">Vectors · BM25 · KG · KV-Cache</text>

          <line x1="10" y1="98" x2="450" y2="98" stroke="var(--svg-border)" stroke-dasharray="4 4"/>
          <text x="10" y="118" font-size="10.5" font-weight="800" fill="var(--success)">HALF 2 · ONLINE QUERY</text>

          <rect x="10" y="132" width="90" height="52" rx="9" fill="var(--svg-node)" stroke="var(--svg-border)"/>
          <text x="55" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--svg-text)">User Query</text>
          <text x="55" y="171" text-anchor="middle" font-size="9.5" fill="var(--svg-muted)">Route / HyDE</text>
          <line x1="100" y1="158" x2="122" y2="158" stroke="var(--svg-arrow)" stroke-width="1.5" marker-end="url(#intro-arr)"/>

          <rect x="126" y="132" width="104" height="52" rx="9" fill="var(--svg-node)" stroke="var(--svg-border)"/>
          <text x="178" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--svg-text)">Retrieve</text>
          <text x="178" y="171" text-anchor="middle" font-size="9.5" fill="var(--svg-muted)">Search / Hop</text>
          <line x1="230" y1="158" x2="252" y2="158" stroke="var(--svg-arrow)" stroke-width="1.5" marker-end="url(#intro-arr)"/>

          <rect x="256" y="132" width="94" height="52" rx="9" fill="var(--svg-node)" stroke="var(--svg-border)"/>
          <text x="303" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--svg-text)">Gate &amp; Rank</text>
          <text x="303" y="171" text-anchor="middle" font-size="9.5" fill="var(--svg-muted)">CRAG / Rerank</text>
          <line x1="350" y1="158" x2="370" y2="158" stroke="var(--svg-arrow)" stroke-width="1.5" marker-end="url(#intro-arr)"/>

          <rect x="374" y="132" width="76" height="52" rx="9" fill="var(--svg-node-active)" stroke="var(--success)"/>
          <text x="412" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--svg-text)">LLM</text>
          <text x="412" y="171" text-anchor="middle" font-size="9.5" fill="var(--svg-muted)">+ Citations</text>

          <path d="M 355 76 L 355 90 L 198 90 L 198 128" fill="none" stroke="var(--primary)" stroke-dasharray="4 3" marker-end="url(#intro-arr)"/>
          <text x="230" y="214" text-anchor="middle" font-size="10.5" fill="var(--svg-muted)">Modern Agentic RAG turns Half 2 into an iterative Think → Search → Verify loop.</text>
        </svg>
      `;
    }
  }

  document.querySelectorAll("[data-intro-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.introMode = btn.dataset.introMode;
      document.querySelectorAll("[data-intro-mode]").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      renderIntroVisual();
    });
  });

  /* ------------------------------------------------------------------------
     Section 2: Dataset & Target Highlighter
     ------------------------------------------------------------------------ */
  function renderVisualSpecSVG(rows) {
    const maxT = 150;
    return `
      <svg viewBox="0 0 320 135" style="width:100%;background:var(--surface-subtle);border:1px solid var(--border);border-radius:10px;padding:4px;" aria-label="Seal Thermal Spec Chart">
        <text x="10" y="16" font-size="10" font-weight="800" fill="var(--svg-muted)">MAX TEMP (°C) &amp; UNIT COST — PDF BAR CHART</text>
        <line x1="115" y1="26" x2="115" y2="122" stroke="var(--svg-border)"/>
        ${rows.map((r, i) => {
          const y = 32 + i * 32;
          const bw = Math.round((r.temp / maxT) * 145);
          const col = i === 2 ? "#10b981" : i === 1 ? "#f59e0b" : "#94a3b8";
          return `
            <text x="10" y="${y + 13}" font-size="10" font-weight="700" fill="var(--svg-text)">${r.name.split(" ")[0]}</text>
            <rect x="120" y="${y + 2}" width="${bw}" height="15" rx="4" fill="${col}"/>
            <text x="${126 + bw}" y="${y + 13}" font-size="10" font-weight="700" fill="var(--svg-text)">${r.temp}°C · ${r.cost}</text>
          `;
        }).join("")}
      </svg>
    `;
  }

  function renderDataset() {
    const strip = document.getElementById("dataset-query-strip");
    const callout = document.getElementById("dataset-query-callout");
    const badge = document.getElementById("dataset-query-badge");
    const grid = document.getElementById("dataset-grid");

    const q = D.queries.find((x) => x.id === state.datasetQueryId) || D.queries[0];
    badge.textContent = q.difficulty;

    strip.innerHTML = D.queries
      .map(
        (item) => `
      <button type="button" class="query-btn ${item.id === state.datasetQueryId ? "active" : ""}" data-ds-q="${item.id}">
        ${item.label}
      </button>
    `
      )
      .join("");

    strip.querySelectorAll("[data-ds-q]").forEach((b) =>
      b.addEventListener("click", () => {
        state.datasetQueryId = b.dataset.dsQ;
        renderDataset();
      })
    );

    callout.innerHTML = `
      <div><strong>Question:</strong> "${q.question}"</div>
      <div><strong>Why it tests RAG:</strong> ${q.whyTricky}</div>
      <div><strong>Gold Answer:</strong> <span style="color:var(--success);font-weight:600;">${q.goldAnswer}</span>
        ${q.targets.includes("WEB-FALLBACK") ? `<span class="pill pill-amber" style="margin-left:6px;">Requires External Web Search / Abstain</span>` : ""}
      </div>
    `;

    grid.innerHTML = D.dataset
      .map((doc) => {
        const hit = doc.chunks.some((c) => q.targets.includes(c.id));
        return `
        <article class="card doc-card ${hit ? "is-highlighted" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="pill pill-${doc.badgeColor}">${doc.id} · ${doc.file}</span>
            <span class="pill" style="background:var(--surface-subtle);color:var(--text-dim);">${doc.stability}</span>
          </div>
          <div>
            <h3 style="margin:0 0 2px;font-size:16px;">${doc.title}</h3>
            <div style="font-size:12px;color:var(--text-dim);">${doc.summary}</div>
          </div>
          ${doc.isVisual ? renderVisualSpecSVG(doc.visualRows) : ""}
          <div style="display:grid;gap:8px;">
            ${doc.chunks
              .map(
                (c) => `
              <div class="chunk-box" style="${q.targets.includes(c.id) ? "border-color:var(--primary);background:var(--primary-soft);" : ""}">
                <div><span class="chunk-id">[${c.id}]</span>${c.text}</div>
                <div class="chunk-note">${c.note}</div>
              </div>
            `
              )
              .join("")}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;">
            ${doc.entities.map((e) => `<span class="pill" style="background:var(--surface-subtle);color:var(--text-muted);font-size:10.5px;">#${e}</span>`).join("")}
          </div>
        </article>
      `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Section 3: Interactive Workflow Explorer (12 Paradigms)
     ------------------------------------------------------------------------ */
  function stopAutoPlay() {
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
    }
    const playBtn = document.getElementById("step-play");
    if (playBtn) playBtn.textContent = "▶ Auto-Play";
  }

  function renderExplorerSidebar() {
    const sb = document.getElementById("paradigm-sidebar");
    const groups = [...new Set(D.paradigms.map((p) => p.eraShort))];
    sb.innerHTML = groups
      .map((era) => {
        const items = D.paradigms.filter((p) => p.eraShort === era);
        return `
        <div class="era-label">${era}</div>
        ${items
          .map(
            (p) => `
          <button type="button" class="paradigm-btn ${p.id === state.explorerParadigmId ? "active" : ""}" data-p-id="${p.id}">
            <span style="display:flex;align-items:center;gap:8px;">
              <span class="swatch" style="background:${p.color};"></span>
              <span>${p.name}</span>
            </span>
            <span style="font-size:11px;color:var(--text-dim);">${p.accuracy}%</span>
          </button>
        `
          )
          .join("")}
      `;
      })
      .join("");

    sb.querySelectorAll("[data-p-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAutoPlay();
        state.explorerParadigmId = btn.dataset.pId;
        state.explorerStep = 0;
        renderExplorer();
      });
    });
  }

  function renderExplorer() {
    renderExplorerSidebar();
    const p = D.paradigms.find((x) => x.id === state.explorerParadigmId) || D.paradigms[0];
    const q = D.queries.find((x) => x.id === state.explorerQueryId) || D.queries[0];
    const trace = D.traces[q.id][p.id];

    // Query Strip
    const qStrip = document.getElementById("explorer-query-strip");
    document.getElementById("explorer-active-question").textContent = `"${q.question}"`;
    qStrip.innerHTML = D.queries
      .map(
        (item) => `
      <button type="button" class="query-btn ${item.id === state.explorerQueryId ? "active" : ""}" data-exp-q="${item.id}">
        ${item.id} · ${item.difficulty}
      </button>
    `
      )
      .join("");
    qStrip.querySelectorAll("[data-exp-q]").forEach((b) =>
      b.addEventListener("click", () => {
        state.explorerQueryId = b.dataset.expQ;
        renderExplorer();
      })
    );

    // Header
    document.getElementById("exp-era").textContent = p.era;
    document.getElementById("exp-latency").textContent = `Latency: ${p.latency}`;
    document.getElementById("exp-cost").textContent = `Cost: ${p.cost}`;
    document.getElementById("exp-title").textContent = p.name;
    document.getElementById("exp-oneliner").textContent = p.oneLiner;

    // SVG Diagram
    document.getElementById("diagram-frame").innerHTML = DIAGRAMS.render(
      p.diagramType,
      state.explorerStep,
      p.color
    );

    // 4-Step Playbook
    const stepStrip = document.getElementById("step-strip");
    stepStrip.innerHTML = p.steps
      .map(
        (st, idx) => `
      <button type="button" class="step-pill ${idx === state.explorerStep ? "active" : ""}" data-step-idx="${idx}">
        <div class="step-pill-title">${st.title}</div>
        <div class="step-pill-desc">${st.desc}</div>
      </button>
    `
      )
      .join("");
    stepStrip.querySelectorAll("[data-step-idx]").forEach((b) =>
      b.addEventListener("click", () => {
        stopAutoPlay();
        state.explorerStep = Number(b.dataset.stepIdx);
        renderExplorer();
      })
    );

    // Trace Card
    document.getElementById("trace-query-text").textContent = `${p.name} running ${q.id}: "${q.question}"`;
    const vPill = document.getElementById("trace-verdict-pill");
    vPill.className = `pill pill-${trace.verdict}`;
    vPill.textContent = trace.verdictLabel;

    document.getElementById("trace-evidence").innerHTML =
      trace.retrieved
        .map((r) => `<span class="pill pill-pass">✓ ${r}</span>`)
        .join("") +
      trace.missed
        .map((m) => `<span class="pill pill-fail">✗ Missed: ${m}</span>`)
        .join("");

    document.getElementById("trace-log").innerHTML = trace.traceSteps
      .map((s) => `<li>${s}</li>`)
      .join("");

    document.getElementById("trace-output").textContent = trace.output;

    // Bullet Breakdown
    document.getElementById("exp-mechanics").innerHTML = p.mechanics.map((m) => `<li>${m}</li>`).join("");
    document.getElementById("exp-solves").innerHTML = p.solves.map((m) => `<li>${m}</li>`).join("");
    document.getElementById("exp-fails").innerHTML = p.failsAt.map((m) => `<li>${m}</li>`).join("");
    document.getElementById("exp-stack").innerHTML = p.stack
      .map((s) => `<span class="pill" style="background:var(--surface-subtle);color:var(--text);">${s}</span>`)
      .join("");
  }

  document.getElementById("step-prev").addEventListener("click", () => {
    stopAutoPlay();
    state.explorerStep = (state.explorerStep + 3) % 4;
    renderExplorer();
  });

  document.getElementById("step-next").addEventListener("click", () => {
    stopAutoPlay();
    state.explorerStep = (state.explorerStep + 1) % 4;
    renderExplorer();
  });

  document.getElementById("step-play").addEventListener("click", () => {
    const btn = document.getElementById("step-play");
    if (state.playTimer) {
      stopAutoPlay();
      return;
    }
    btn.textContent = "❚❚ Pause";
    state.playTimer = setInterval(() => {
      state.explorerStep = (state.explorerStep + 1) % 4;
      renderExplorer();
    }, 1500);
  });

  /* ------------------------------------------------------------------------
     Section 4: Side-by-Side Showdown
     ------------------------------------------------------------------------ */
  const bestContrastByQuery = {
    Q1: ["naive", "hybrid", "contextual", "cag"],
    Q2: ["naive", "hybrid", "graphrag", "agentic"],
    Q3: ["naive", "crag", "selfrag", "agentic"],
    Q4: ["naive", "hybrid", "multimodal", "agentic"],
    Q5: ["naive", "hybrid", "raptor", "graphrag"],
    Q6: ["naive", "graphrag", "adaptive", "cag"]
  };

  function renderShowdown() {
    const strip = document.getElementById("showdown-query-strip");
    strip.innerHTML = D.queries
      .map(
        (item) => `
      <button type="button" class="query-btn ${item.id === state.showdownQueryId ? "active" : ""}" data-sd-q="${item.id}">
        ${item.label}
      </button>
    `
      )
      .join("");

    strip.querySelectorAll("[data-sd-q]").forEach((b) =>
      b.addEventListener("click", () => {
        state.showdownQueryId = b.dataset.sdQ;
        state.showdownCols = [...bestContrastByQuery[state.showdownQueryId]];
        renderShowdown();
      })
    );

    const grid = document.getElementById("showdown-grid");
    const q = D.queries.find((x) => x.id === state.showdownQueryId);

    grid.innerHTML = state.showdownCols
      .map((pid, colIdx) => {
        const p = D.paradigms.find((x) => x.id === pid);
        const tr = D.traces[q.id][pid];
        return `
        <div class="card showdown-card" style="border-top:4px solid ${p.color};">
          <select class="btn btn-sm showdown-select" data-col="${colIdx}" style="width:100%;justify-content:space-between;">
            ${D.paradigms
              .map((opt) => `<option value="${opt.id}" ${opt.id === pid ? "selected" : ""}>${opt.name}</option>`)
              .join("")}
          </select>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="pill pill-${tr.verdict}">${tr.verdictLabel}</span>
            <span style="font-size:11.5px;color:var(--text-dim);">${p.latency}</span>
          </div>
          <div class="card-subtle" style="padding:10px;font-size:12px;">
            <strong style="display:block;margin-bottom:4px;color:var(--text-dim);">Context Hits</strong>
            ${tr.retrieved.map((r) => `<div style="color:var(--success);">✓ ${r}</div>`).join("")}
            ${tr.missed.map((m) => `<div style="color:var(--danger);">✗ ${m}</div>`).join("")}
          </div>
          <div style="font-size:13px;line-height:1.45;">
            <strong style="font-size:11.5px;color:var(--text-dim);display:block;margin-bottom:2px;">Output</strong>
            ${tr.output}
          </div>
        </div>
      `;
      })
      .join("");

    grid.querySelectorAll(".showdown-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        state.showdownCols[Number(sel.dataset.col)] = sel.value;
        renderShowdown();
      });
    });
  }

  document.getElementById("showdown-auto-btn").addEventListener("click", () => {
    state.showdownCols = [...bestContrastByQuery[state.showdownQueryId]];
    renderShowdown();
  });

  /* ------------------------------------------------------------------------
     Section 5: Quadrant Map, Spot the Difference & Master Matrix
     ------------------------------------------------------------------------ */
  function renderQuadrant() {
    const w = 540, h = 340, padL = 48, padR = 26, padT = 46, padB = 40;
    const xScale = (val) => padL + (val / 100) * (w - padL - padR);
    const yScale = (val) => (h - padB) - ((val - 35) / 68) * (h - padT - padB);

    const layout = {
      naive:      { cx: 15, cy: 42, label: "Naive RAG",           dx: 10,  dy: 4,   anchor: "start"  },
      hybrid:     { cx: 33, cy: 74, label: "Hybrid + Rerank",     dx: -10, dy: 4,   anchor: "end"    },
      hyde:       { cx: 39, cy: 68, label: "HyDE",                dx: 10,  dy: 6,   anchor: "start"  },
      contextual: { cx: 44, cy: 79, label: "Contextual",          dx: -10, dy: -4,  anchor: "end"    },
      cag:        { cx: 52, cy: 89, label: "CAG / MemoRAG",       dx: -10, dy: -2,  anchor: "end"    },
      adaptive:   { cx: 56, cy: 80, label: "Adaptive",            dx: 10,  dy: 12,  anchor: "start"  },
      crag:       { cx: 62, cy: 85, label: "CRAG",                dx: -10, dy: -8,  anchor: "end"    },
      raptor:     { cx: 69, cy: 83, label: "RAPTOR",              dx: 10,  dy: 12,  anchor: "start"  },
      selfrag:    { cx: 73, cy: 87, label: "Self-RAG",            dx: 10,  dy: 2,   anchor: "start"  },
      multimodal: { cx: 77, cy: 91, label: "ColPali",             dx: -10, dy: -8,  anchor: "end"    },
      graphrag:   { cx: 84, cy: 92, label: "GraphRAG",            dx: 10,  dy: 10,  anchor: "start"  },
      agentic:    { cx: 93, cy: 96, label: "Agentic / Search-R1", dx: -10, dy: -8,  anchor: "end"    }
    };

    const svg = `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;background:var(--surface-subtle);border-radius:12px;border:1px solid var(--border);" aria-label="RAG Complexity vs Accuracy Quadrant">
        <!-- Axes & Midlines -->
        <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="var(--svg-border)"/>
        <line x1="${padL}" y1="${padT - 10}" x2="${padL}" y2="${h - padB}" stroke="var(--svg-border)"/>
        <line x1="${xScale(55)}" y1="${padT - 10}" x2="${xScale(55)}" y2="${h - padB}" stroke="var(--svg-border)" stroke-dasharray="4 4"/>
        <line x1="${padL}" y1="${yScale(75)}" x2="${w - padR}" y2="${yScale(75)}" stroke="var(--svg-border)" stroke-dasharray="4 4"/>

        <!-- Quadrant Headers (well above highest node) -->
        <text x="${padL + 8}" y="24" font-size="10" font-weight="800" fill="var(--success)">SWEET SPOT (High Gain / Low Ops)</text>
        <text x="${w - padR - 4}" y="24" text-anchor="end" font-size="10" font-weight="800" fill="var(--primary)">POWERHOUSES (Deep Reasoning)</text>
        <text x="${(padL + w - padR) / 2}" y="${h - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--svg-muted)">Engineering Complexity &amp; Latency →</text>
        <text x="15" y="${(padT + h - padB) / 2}" text-anchor="middle" transform="rotate(-90 15 ${(padT + h - padB) / 2})" font-size="11" font-weight="700" fill="var(--svg-muted)">Reasoning Accuracy →</text>

        ${D.paradigms
          .map((p) => {
            const cfg = layout[p.id];
            const cx = xScale(cfg.cx);
            const cy = yScale(cfg.cy);
            return `
            <g class="quad-node" data-quad-id="${p.id}" style="cursor:pointer;">
              <circle class="quad-dot" cx="${cx}" cy="${cy}" r="6.5" fill="${p.color}" stroke="#fff" stroke-width="1.8"/>
              <text x="${cx + cfg.dx}" y="${cy + cfg.dy}" text-anchor="${cfg.anchor}" font-size="10" font-weight="700" fill="var(--svg-text)">${cfg.label}</text>
            </g>
          `;
          })
          .join("")}
      </svg>
      <div class="card-subtle" style="margin-top:12px;display:grid;gap:6px;font-size:12.5px;color:var(--text-muted);">
        <strong style="color:var(--text);font-size:13px;">How to Read This Map</strong>
        <div>• <strong>Start in the Sweet Spot:</strong> <em>Hybrid+Rerank</em>, <em>Contextual Retrieval</em>, and <em>L1 CAG</em> solve ~80% of production needs with modest complexity.</div>
        <div>• <strong>Step Right for Hard Queries:</strong> Add <em>CRAG</em> when data goes missing, <em>ColPali</em> for PDF charts, and <em>GraphRAG / Agentic Search-R1</em> for multi-hop puzzles.</div>
        <div>• <strong>Combine via Adaptive Router:</strong> Modern 2026 architectures sit in multiple quadrants at once by routing easy queries left and hard ones right!</div>
      </div>
    `;

    const box = document.getElementById("quadrant-box");
    box.innerHTML = svg;
    box.querySelectorAll("[data-quad-id]").forEach((el) => {
      el.addEventListener("click", () => {
        stopAutoPlay();
        state.explorerParadigmId = el.dataset.quadId;
        state.explorerStep = 0;
        renderExplorer();
        document.getElementById("explorer").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderSpotDifferences() {
    const container = document.getElementById("spot-diff-list");
    container.innerHTML = D.spotDifferences
      .map(
        (d) => `
      <div class="card-subtle" style="padding:12px 14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;">
          <strong style="font-size:13.5px;">${d.title}</strong>
          <span class="pill pill-violet" style="font-size:10.5px;">${d.tag}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12px;color:var(--text-muted);margin-bottom:6px;">
          <div><strong style="color:var(--text);">${d.leftName}:</strong> ${d.leftDesc}</div>
          <div><strong style="color:var(--text);">${d.rightName}:</strong> ${d.rightDesc}</div>
        </div>
        <div style="font-size:12px;color:var(--primary);font-weight:600;">Takeaway: ${d.takeaway}</div>
      </div>
    `
      )
      .join("");
  }

  function renderMatrix() {
    const tbody = document.getElementById("matrix-tbody");
    const rows = D.paradigms.filter((p) =>
      state.matrixFilter === "all" ? true : p.era.includes(state.matrixFilter)
    );
    tbody.innerHTML = rows
      .map(
        (p) => `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:8px;font-weight:700;">
            <span class="swatch" style="background:${p.color};"></span>
            <span>${p.name}</span>
          </div>
        </td>
        <td><span class="pill" style="background:var(--surface-subtle);color:var(--text-muted);">${p.eraShort}</span></td>
        <td>${p.tagline}</td>
        <td class="mono" style="font-size:12px;">${p.latency}<br><span style="color:var(--text-dim);">${p.cost}</span></td>
        <td>${p.solves[0]}</td>
        <td style="color:var(--danger);">${p.failsAt[0]}</td>
      </tr>
    `
      )
      .join("");
  }

  document.querySelectorAll("[data-era-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.matrixFilter = btn.dataset.eraFilter;
      document.querySelectorAll("[data-era-filter]").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      renderMatrix();
    });
  });

  /* ------------------------------------------------------------------------
     Section 6: Decision Wizard & Learning Roadmap
     ------------------------------------------------------------------------ */
  function renderWizard() {
    const data = document.getElementById("wiz-data").value;
    const query = document.getElementById("wiz-query").value;
    const budget = document.getElementById("wiz-budget").value;
    const out = document.getElementById("wizard-result");

    let rec = "";
    let why = "";
    let stack = "";

    if (data === "small-static" && budget === "fast") {
      rec = "CAG (Cache-Augmented Generation) + KV-Cache";
      why = "Your entire knowledge base fits inside a modern context window and rarely updates. Pre-compute its KV-Cache once for sub-50ms latency and zero retrieval misses!";
      stack = "vLLM / Gemini Context Caching + Adaptive Router";
    } else if (data === "visual-pdf") {
      rec = "Multimodal RAG (ColPali + VLM) + Hybrid Fallback";
      why = "Skip fragile OCR! Embed PDF pages directly as visual patches and match with MaxSim late interaction so charts, tables, and diagrams remain intact.";
      stack = "ColPali / ColQwen2 + Qdrant Multi-Vector + VLM";
    } else if (query === "fresh") {
      rec = "CRAG (Corrective RAG) + Hybrid Baseline";
      why = "CRAG puts an evaluator gate in front of your LLM: when internal docs lack the answer, it discards noisy chunks and triggers Live Web Search instead of hallucinating.";
      stack = "BM25 + Dense + Reranker + LangGraph CRAG Evaluator + Web API";
    } else if (data === "connected" || query === "multihop") {
      if (budget === "accuracy") {
        rec = "Agentic RAG (Search-R1 Pattern) + LightRAG / HippoRAG over MCP";
        why = "Combines autonomous iterative reasoning (Think -> Search -> Verify) with fast dual-level or PageRank graph traversal across multi-hop docs.";
        stack = "MCP Servers + LightRAG / HippoRAG + LangGraph / RL Reasoner";
      } else {
        rec = "LightRAG / HippoRAG + Adaptive Router";
        why = "Captures multi-hop entity relationships at a fraction of classic GraphRAG cost, while routing simple questions to fast Hybrid search.";
        stack = "LightRAG + Semantic Router + RRF";
      }
    } else if (query === "global") {
      rec = "RAPTOR Hierarchical Tree (or GraphRAG Global Community Search)";
      why = "Top-K vector search suffers from tunnel vision on broad summary queries. RAPTOR cluster summaries synthesize themes across the whole corpus.";
      stack = "UMAP + GMM Tree Builder + Collapsed Tree Index";
    } else {
      rec = "2026 Tiered Baseline: Contextual Retrieval + Hybrid (BM25 + Vector + Rerank) + L1 CAG Cache";
      why = "Cuts retrieval failures dramatically by keeping chunk headers intact, matching exact SKUs via BM25, promoting top hits with a Cross-Encoder, and caching stable FAQs.";
      stack = "Contextual Chunker + Hybrid Index + BGE/Cohere Reranker + L1 Cache";
    }

    out.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
        <strong style="font-size:15px;color:var(--primary);">Recommended Architecture: ${rec}</strong>
        <span class="pill pill-blue">${stack}</span>
      </div>
      <p style="margin:0;font-size:13.5px;">${why}</p>
    `;
  }

  ["wiz-data", "wiz-query", "wiz-budget"].forEach((id) => {
    document.getElementById(id).addEventListener("change", renderWizard);
  });

  function renderRoadmap() {
    const list = document.getElementById("roadmap-list");
    list.innerHTML = D.roadmap
      .map((st, idx) => {
        const checked = !!state.roadmapDone[idx];
        return `
        <div class="card roadmap-item" style="${checked ? "opacity:0.78;" : ""}">
          <div class="stage-badge" style="background:${st.color};">
            ${st.stage}
            <span class="stage-dur">${st.duration}</span>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <h3 style="margin:0;font-size:17px;">${st.title}</h3>
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;color:var(--text-muted);">
                <input type="checkbox" data-rm-idx="${idx}" ${checked ? "checked" : ""} />
                Mark Mastered
              </label>
            </div>
            <ul class="clean-list">
              ${st.bullets.map((b) => `<li>${b}</li>`).join("")}
            </ul>
            <div style="margin-top:10px;font-size:12px;font-weight:700;color:${st.color};">${st.unlock}</div>
          </div>
        </div>
      `;
      })
      .join("");

    list.querySelectorAll("[data-rm-idx]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.roadmapDone[cb.dataset.rmIdx] = cb.checked;
        try {
          localStorage.setItem("rag_atlas_roadmap", JSON.stringify(state.roadmapDone));
        } catch (e) {}
        renderRoadmap();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Initial Boot
     ------------------------------------------------------------------------ */
  applyTheme();
  renderIntroVisual();
  renderDataset();
  renderExplorer();
  renderShowdown();
  renderQuadrant();
  renderSpotDifferences();
  renderMatrix();
  renderWizard();
  renderRoadmap();
})();
