/* ==========================================================================
   RAG Visual Atlas — Core Dataset, 12 Paradigms, Traces & Roadmap Data
   Domain: NovaBrew Coffee Co. (Tiny 6-Doc Benchmark Corpus)
   ========================================================================== */

window.RAG_DATA = {
  dataset: [
    {
      id: "DOC-1",
      file: "manual.md",
      title: "Engineering Manual",
      type: "Text / Chunk-Split Trap",
      stability: "Dynamic",
      badgeColor: "blue",
      summary: "Splits title from troubleshooting step across chunk boundary.",
      chunks: [
        {
          id: "C1a",
          text: "NovaBrew Espresso X2 Technical Guide — Steam Boiler & Valve Troubleshooting.",
          note: "Header chunk (often separated by fixed 500-char chunking)"
        },
        {
          id: "C1b",
          text: "If the valve displays error code ERR-409, flush the steam boiler with a 2% citric acid rinse for 90 seconds. Do not use vinegar on copper seals.",
          note: "Orphan chunk: lacks 'Espresso X2' name; uses exact code ERR-409"
        }
      ],
      entities: ["Espresso X2", "ERR-409", "Copper Seals", "Citric Acid"]
    },
    {
      id: "DOC-2",
      file: "suppliers.md",
      title: "Supply Chain Memo",
      type: "Text / Bridge Document",
      stability: "Dynamic",
      badgeColor: "violet",
      summary: "Links copper seals to supplier NordicSeal AB.",
      chunks: [
        {
          id: "C2a",
          text: "All copper seals used in the NovaBrew Espresso X2 steam assembly are supplied exclusively by NordicSeal AB (Gothenburg).",
          note: "Never mentions ERR-409 or TitanSeal-9 — acts as Hop #2"
        }
      ],
      entities: ["Espresso X2", "Copper Seals", "NordicSeal AB"]
    },
    {
      id: "DOC-3",
      file: "incident_oct26.md",
      title: "Safety & Recall Notice",
      type: "Text / Multi-Hop Target",
      stability: "Dynamic",
      badgeColor: "rose",
      summary: "Links NordicSeal AB recall to replacement TitanSeal-9.",
      chunks: [
        {
          id: "C3a",
          text: "October 2026 Compliance Notice: NordicSeal AB issued a recall for batch NS-26B gaskets due to heat-warping above 110°C. Approved replacement part: TitanSeal-9.",
          note: "Never mentions Espresso X2 or ERR-409 — invisible to 1-hop search!"
        }
      ],
      entities: ["NordicSeal AB", "NS-26B", "TitanSeal-9", "110°C Recall"]
    },
    {
      id: "DOC-4",
      file: "warranty.md",
      title: "Static Warranty Policy",
      type: "Stable Golden Rules",
      stability: "Static",
      badgeColor: "emerald",
      summary: "Unchanging corporate rules ideal for CAG KV-Cache.",
      chunks: [
        {
          id: "C4a",
          text: "All NovaBrew machines carry a 2-year standard warranty. Descaling damage caused by vinegar voids warranty coverage. Standard replacement shipping takes 3 business days.",
          note: "Rarely changes; fast lookup via KV-cache"
        }
      ],
      entities: ["2-Year Warranty", "Vinegar Exclusion"]
    },
    {
      id: "DOC-5",
      file: "seal_specs_page.pdf",
      title: "Visual Seal Spec Chart",
      type: "Visual PDF / Non-Text Chart",
      stability: "Static",
      badgeColor: "amber",
      summary: "Bar chart inside PDF image; standard text-only OCR misses values.",
      isVisual: true,
      visualRows: [
        { name: "Standard Silicone", temp: 95, cost: "$12", status: "Low temp" },
        { name: "Copper Seal (Legacy)", temp: 108, cost: "$24", status: "Recalled >110°C" },
        { name: "TitanSeal-9 (Upgraded)", temp: 140, cost: "$38", status: "Approved" }
      ],
      chunks: [
        {
          id: "C5-IMG",
          text: "[PDF Page Image: Bar chart comparing seal thermal rating (°C) & unit cost ($)]",
          note: "Only Vision/ColPali patch embeddings read the chart bars accurately"
        }
      ],
      entities: ["TitanSeal-9", "140°C", "$38"]
    },
    {
      id: "DOC-6",
      file: "customer_logs.md",
      title: "Field Reviews & Tickets",
      type: "Corpus Logs / Global Themes",
      stability: "Dynamic",
      badgeColor: "cyan",
      summary: "3 field tickets exposing systemic reliability patterns.",
      chunks: [
        {
          id: "C6a",
          text: "Ticket #812: X2 unit steamed unevenly after 4 months; technician traced it to degraded copper seals.",
          note: "Pattern 1: Copper seal wear"
        },
        {
          id: "C6b",
          text: "Ticket #849: Swapped legacy gasket for TitanSeal-9; boiler pressure stabilized immediately.",
          note: "Pattern 2: TitanSeal-9 fix"
        },
        {
          id: "C6c",
          text: "Ticket #903: Customer used household vinegar, corroded seal, warranty claim denied per policy.",
          note: "Pattern 3: Vinegar misuse"
        }
      ],
      entities: ["Copper Seals", "TitanSeal-9", "Warranty Denied"]
    }
  ],

  queries: [
    {
      id: "Q1",
      label: "Q1 · Exact Code + Context Trap",
      difficulty: "Precision Lookup",
      question: "My Espresso X2 shows ERR-409. How do I fix it?",
      targets: ["C1a", "C1b"],
      whyTricky: "Dense vector search often misses exact alphanumeric codes ('ERR-409') and C1b doesn't contain the word 'Espresso X2'!",
      goldAnswer: "Flush the Espresso X2 steam boiler with a 2% citric acid rinse for 90 seconds. Never use vinegar on the copper seals."
    },
    {
      id: "Q2",
      label: "Q2 · 3-Hop Relational Chain",
      difficulty: "Multi-Hop Reasoning",
      question: "If my X2 throws ERR-409 and leaks steam, which replacement gasket part should I order?",
      targets: ["C1b", "C2a", "C3a"],
      whyTricky: "3 separate documents form a chain: ERR-409 -> Copper Seals (DOC-1) -> NordicSeal AB (DOC-2) -> TitanSeal-9 (DOC-3). DOC-3 never mentions X2 or ERR-409!",
      goldAnswer: "Order TitanSeal-9. ERR-409 affects Espresso X2 copper seals (supplied by NordicSeal AB), whose NS-26B batch was recalled in Oct 2026 in favor of TitanSeal-9."
    },
    {
      id: "Q3",
      label: "Q3 · Out-of-Corpus / Missing Fact",
      difficulty: "Verification & Fallback",
      question: "What is today's EU import tariff rate on TitanSeal-9 gaskets?",
      targets: ["WEB-FALLBACK"],
      whyTricky: "This fact does NOT exist in the 6 documents. Unverified RAG pipelines either hallucinate a number or dump irrelevant gasket chunks.",
      goldAnswer: "Not found in NovaBrew internal docs -> CRAG triggers live web search (or Self-RAG abstains with [IsSupported: False])."
    },
    {
      id: "Q4",
      label: "Q4 · Visual Chart PDF Query",
      difficulty: "Multimodal Layout",
      question: "Which seal survives 130°C and how much does it cost?",
      targets: ["C5-IMG"],
      whyTricky: "Thermal ratings and prices only exist inside a PDF bar chart (DOC-5), where plain OCR breaks or loses bar-to-label alignment.",
      goldAnswer: "TitanSeal-9 — rated up to 140°C (the only seal above 130°C) at $38 per unit."
    },
    {
      id: "Q5",
      label: "Q5 · Global Corpus Synthesis",
      difficulty: "Holistic Sensemaking",
      question: "What are the top systemic reliability themes across all NovaBrew logs and notices?",
      targets: ["C1b", "C2a", "C3a", "C4a", "C6a", "C6b", "C6c"],
      whyTricky: "Top-k vector search only inspects 2–3 chunks, missing half the story. Needs hierarchical tree summaries (RAPTOR) or Graph communities.",
      goldAnswer: "Three systemic themes: (1) Legacy NordicSeal copper seals warp/degrade >110°C, (2) Migration to TitanSeal-9 resolves steam leaks, (3) Vinegar descaling causes corrosion and voids warranties."
    },
    {
      id: "Q6",
      label: "Q6 · Stable Static Policy",
      difficulty: "Zero-Latency Routing",
      question: "Does descaling with vinegar void the 2-year warranty?",
      targets: ["C4a"],
      whyTricky: "Running heavy GraphRAG or multi-step Agentic loops here wastes 3 seconds and tokens. Adaptive Routing or CAG KV-Cache answers in <50ms.",
      goldAnswer: "Yes — per warranty.md, descaling damage from vinegar explicitly voids the 2-year warranty."
    }
  ],

  paradigms: [
    {
      id: "naive",
      name: "Naive RAG",
      era: "Era 1 · Standard (2022–2023)",
      eraShort: "Era 1 · Standard",
      tagline: "Chunk -> Embed -> Top-K Cosine -> Stuff into Prompt.",
      color: "#64748b",
      latency: "~220 ms",
      cost: "Low ($)",
      complexity: 15,
      accuracy: 42,
      diagramType: "naive",
      oneLiner: "The original baseline pipeline: slice documents into fixed blocks, run one cosine similarity lookup, and paste top chunks directly into the LLM prompt.",
      mechanics: [
        "Splits documents mechanically every N characters/tokens (e.g., 500 tokens), ignoring headings or context.",
        "Converts every chunk into a single dense embedding vector (Bi-Encoder).",
        "Embeds the raw user query once and fetches Top-K (e.g., K=2 or 3) nearest neighbors.",
        "Passes retrieved text blindly to the generator with zero relevance grading or fallback."
      ],
      solves: [
        "Gives an LLM basic access to external/private files without expensive fine-tuning.",
        "Takes under 50 lines of code to prototype for simple FAQs."
      ],
      failsAt: [
        "Exact codes & SKUs (e.g., ERR-409) get blurred inside semantic embeddings.",
        "Orphan chunks lose document titles ('This machine' -> which model?).",
        "Zero multi-hop chaining across separate documents; hallucinates when data is missing."
      ],
      stack: ["Fixed TextSplitter", "OpenAI / BGE Bi-Encoder", "Chroma / FAISS", "Single Prompt"],
      steps: [
        { node: "query", title: "1. Raw Query", desc: "Takes user text verbatim without rewriting or intent routing." },
        { node: "embed", title: "2. Bi-Encoder Embed", desc: "Compresses entire query into one fixed vector." },
        { node: "search", title: "3. Top-K Vector Scan", desc: "Finds closest chunks by cosine similarity (misses exact codes & hops)." },
        { node: "llm", title: "4. Blind Generation", desc: "Stuffs Top-K chunks into prompt; answers even if context is noisy or incomplete." }
      ]
    },
    {
      id: "hybrid",
      name: "Hybrid RAG + Reranker",
      era: "Era 2 · Refined Production Baseline",
      eraShort: "Era 2 · Refined",
      tagline: "Dense Vector + Sparse BM25 -> RRF Fusion -> Cross-Encoder Rerank.",
      color: "#2563eb",
      latency: "~380 ms",
      cost: "Low–Med ($$)",
      complexity: 35,
      accuracy: 74,
      diagramType: "hybrid",
      oneLiner: "The modern production baseline: blends meaning-based dense search with exact-keyword BM25, merges via Reciprocal Rank Fusion, and re-scores with a precision Cross-Encoder.",
      mechanics: [
        "Dual retrieval: Dense Vector catches paraphrases ('steam fault'), Sparse BM25 nails exact strings ('ERR-409', 'NS-26B').",
        "Reciprocal Rank Fusion (RRF) merges both ranked lists fairly without incompatible score calibration: score = Σ 1/(k + rank).",
        "Fetches a wide candidate pool (e.g., Top-20), then runs a slower, much smarter Cross-Encoder Reranker that reads [Query + Chunk] jointly.",
        "Only the highest-precision Top-3 chunks survive into the LLM prompt."
      ],
      solves: [
        "Eliminates the SKU / error-code blind spot of Naive RAG.",
        "Dramatically cuts noise and 'lost-in-the-middle' prompt bloat via Reranking."
      ],
      failsAt: [
        "Still single-shot: cannot hop across 3 disconnected documents (e.g., DOC-1 -> DOC-2 -> DOC-3).",
        "Cannot read non-OCR chart images or verify out-of-corpus claims."
      ],
      stack: ["BM25 / SPLADE", "Dense Embeddings", "RRF Fusion", "BGE-Reranker / Cohere Rerank"],
      steps: [
        { node: "query", title: "1. Dual Dispatch", desc: "Sends query simultaneously to Semantic Vector index and Keyword BM25 index." },
        { node: "fuse", title: "2. RRF Rank Fusion", desc: "Combines semantic ranks + exact keyword ranks into one unified Top-20 pool." },
        { node: "rerank", title: "3. Cross-Encoder Rerank", desc: "Joint attention scores [Query + Candidate] pairs to promote true winners to Top-3." },
        { node: "llm", title: "4. Grounded Generation", desc: "LLM receives crisp, noise-filtered Top-3 chunks." }
      ]
    },
    {
      id: "hyde",
      name: "Query Transform & HyDE",
      era: "Era 2 · Pre-Retrieval Optimization",
      eraShort: "Era 2 · Refined",
      tagline: "Rewrite queries or hallucinate a Hypothetical Document to bridge vocabulary gaps.",
      color: "#0284c7",
      latency: "~550 ms",
      cost: "Med ($$)",
      complexity: 40,
      accuracy: 70,
      diagramType: "hyde",
      oneLiner: "Fixes short, sloppy user questions BEFORE searching—either expanding into sub-queries or generating a fake textbook-style answer (HyDE) whose tone matches real docs.",
      mechanics: [
        "Query Rewriting / Multi-Query: Turns 1 vague user prompt into 3–4 focused sub-queries.",
        "HyDE (Hypothetical Document Embeddings): Prompts a fast LLM to write a plausible hypothetical answer first (even if facts inside are guessed!).",
        "Embeds the *hypothetical passage* instead of the short question—matching answer-style prose directly to stored answer-style documents.",
        "Retrieves real, verified chunks using that enriched vector and discards the fake draft."
      ],
      solves: [
        "Bridges the 'short conversational query vs. formal technical manual' vocabulary gap.",
        "Breaks compound questions into parallel sub-lookups."
      ],
      failsAt: [
        "If the domain uses ultra-rare internal codes (like ERR-409) unseen in LLM pretraining, HyDE's fake draft can steer search off-course.",
        "Adds an extra LLM call before retrieval even starts."
      ],
      stack: ["LLM Query Rewriter", "HyDE Generator", "Multi-Query Fanout", "RRF Merge"],
      steps: [
        { node: "query", title: "1. Vague User Input", desc: "User asks a short or conversational question." },
        { node: "transform", title: "2. HyDE / Sub-Query Gen", desc: "LLM drafts a formal hypothetical passage (or 3 decomposed sub-queries)." },
        { node: "search", title: "3. Answer-to-Answer Search", desc: "Embeds hypothetical prose to match real manual paragraphs closely." },
        { node: "llm", title: "4. Verified Answer", desc: "Discards hypothetical text; generates final answer purely from real retrieved chunks." }
      ]
    },
    {
      id: "contextual",
      name: "Contextual & Late Chunking",
      era: "Era 2 · Context-Preserving Indexing",
      eraShort: "Era 2 · Refined",
      tagline: "Never orphan a chunk: prepend doc context, map Child->Parent, or embed full doc first.",
      color: "#0d9488",
      latency: "~280 ms (Higher index prep)",
      cost: "Low Query / Med Index",
      complexity: 45,
      accuracy: 78,
      diagramType: "contextual",
      oneLiner: "Attacks RAG failure at indexing time so chunks never lose track of what product, chapter, or entity they belong to.",
      mechanics: [
        "Anthropic Contextual Retrieval: During ingestion, an LLM reads the whole doc and prepends a 1-sentence summary tag to every chunk (e.g., '[Context: NovaBrew Espresso X2 boiler repair]').",
        "Small-to-Big (Parent-Child): Indexes tiny 150-token child chunks for razor-sharp matching, then swaps in the full 1000-token Parent section for the LLM.",
        "Late Chunking: Feeds the ENTIRE document through a long-context embedding model first so every token vector captures surrounding references, then pools/slices into chunks afterward."
      ],
      solves: [
        "Completely eliminates the C1b orphan-chunk bug ('If the valve shows ERR-409...' now knows it belongs to Espresso X2!).",
        "Anthropic benchmarks showed Contextual Retrieval + BM25 + Reranking cuts retrieval failures by up to 67%."
      ],
      failsAt: [
        "Still bound to single-document retrieval—doesn't discover hidden links across separate files.",
        "Requires re-indexing if documents change frequently."
      ],
      stack: ["Anthropic Contextualizer", "ParentDocumentRetriever", "Jina Late Chunking", "Prompt Caching"],
      steps: [
        { node: "ingest", title: "1. Full-Doc Awareness", desc: "Reads entire manual.md before slicing, rather than blinding each chunk." },
        { node: "enrich", title: "2. Prepend / Late-Pool", desc: "Attaches '[NovaBrew Espresso X2]' context or embeds full token sequence first." },
        { node: "search", title: "3. Child Match -> Parent", desc: "Matches small precise chunk (C1b), optionally expands to full parent section (C1a+C1b)." },
        { node: "llm", title: "4. Complete Context", desc: "LLM receives self-contained passages with zero ambiguous pronouns." }
      ]
    },
    {
      id: "adaptive",
      name: "Modular & Adaptive RAG",
      era: "Era 2–3 · Composable Routing",
      eraShort: "Era 3 · Routing & Gates",
      tagline: "Swap monolithic pipelines for swappable modules driven by a live Complexity Router.",
      color: "#059669",
      latency: "40 ms – 1.8 s (Adaptive)",
      cost: "Optimized ($–$$)",
      complexity: 55,
      accuracy: 80,
      diagramType: "adaptive",
      oneLiner: "Treats RAG steps like Lego bricks (Rewrite, Route, Retrieve, Grade) and picks the cheapest, fastest path that fits each query's difficulty.",
      mechanics: [
        "A lightweight classifier/router inspects query complexity before doing expensive work.",
        "Route A (Simple / Static): Skips vector search—uses direct LLM or L1 Cache (e.g., Q6 Warranty).",
        "Route B (Single-Hop Fact): Fires fast Hybrid + Rerank lookup (e.g., Q1 ERR-409).",
        "Route C (Complex / Multi-Hop): Escalates to iterative decomposition or Graph lookup (e.g., Q2)."
      ],
      solves: [
        "Stops wasting 3 seconds and 10x tokens on simple questions while reserving heavy compute for hard queries.",
        "Modular design lets teams swap retrievers or graders without rewriting the app."
      ],
      failsAt: [
        "If the Router misclassifies a tricky query as 'Simple', accuracy collapses immediately.",
        "Requires maintaining multiple sub-pipelines."
      ],
      stack: ["Semantic Router", "LangGraph / LlamaIndex Workflows", "Classifier Gate", "Swappable Modules"],
      steps: [
        { node: "query", title: "1. Query Arrives", desc: "Incoming prompt hits the front-door Semantic Complexity Router." },
        { node: "route", title: "2. Dynamic Routing", desc: "Classifies intent: Static Policy -> Cache | Specific Code -> Hybrid | Multi-hop -> Deep Loop." },
        { node: "exec", title: "3. Matched Module", desc: "Runs ONLY the right-sized retrieval module for this difficulty tier." },
        { node: "llm", title: "4. Tailored Output", desc: "Balances speed, token cost, and accuracy dynamically." }
      ]
    },
    {
      id: "crag",
      name: "CRAG (Corrective RAG)",
      era: "Era 3 · Self-Correcting Gate",
      eraShort: "Era 3 · Routing & Gates",
      tagline: "Grade retrieved chunks BEFORE generating; strip noise or fall back to Web Search.",
      color: "#10b981",
      latency: "~650 ms – 1.5 s",
      cost: "Med ($$)",
      complexity: 62,
      accuracy: 85,
      diagramType: "crag",
      oneLiner: "Acts as a strict bouncer between the Vector DB and the LLM: if retrieved chunks don't actually answer the question, CRAG blocks them and searches the web instead.",
      mechanics: [
        "Runs standard retrieval first, then sends chunks through a lightweight Retrieval Evaluator (often a small T5/classifier or fast LLM).",
        "Assigns one of 3 verdicts: CORRECT (use + refine), AMBIGUOUS (combine refined internal + web), or INCORRECT (discard DB chunks, trigger Web Search).",
        "Knowledge Refinement ('Decompose-then-Recompose'): splits winning docs into sentences, drops irrelevant noise, and keeps only razor-sharp facts."
      ],
      solves: [
        "Eliminates 'Garbage-In, Garbage-Out' hallucinations when the corpus lacks the answer (e.g., Q3 EU tariff rate!).",
        "Trims bloated chunks down to exact relevant sentences."
      ],
      failsAt: [
        "If web search is disabled (air-gapped enterprise) and corpus misses data, CRAG can only abstain.",
        "Still relies on initial 1-hop retrieval unless paired with query loops."
      ],
      stack: ["T5 / Mini-LLM Evaluator", "Knowledge Strip Filter", "Tavily / Web Fallback", "LangGraph CRAG"],
      steps: [
        { node: "search", title: "1. Initial Retrieval", desc: "Pulls top candidate chunks from NovaBrew local vector DB." },
        { node: "grade", title: "2. Relevance Evaluator", desc: "Scores each chunk: Correct, Ambiguous, or Incorrect?" },
        { node: "branch", title: "3. Strip or Web Fallback", desc: "If Correct -> strip noisy sentences. If Incorrect (like Q3) -> discard & query Web!" },
        { node: "llm", title: "4. Clean Generation", desc: "Generator only ever sees verified, high-signal evidence." }
      ]
    },
    {
      id: "selfrag",
      name: "Self-RAG (Reflective Critique)",
      era: "Era 3 · Inline Reflection Tokens",
      eraShort: "Era 3 · Routing & Gates",
      tagline: "LLM critiques itself mid-stream using reflection tags: Retrieve? Relevant? Supported? Useful?",
      color: "#eab308",
      latency: "~800 ms – 1.6 s",
      cost: "Med–High ($$$)",
      complexity: 68,
      accuracy: 86,
      diagramType: "selfrag",
      oneLiner: "Turns the generator itself into an internal auditor that decides whether to retrieve, grades every passage, and checks if every generated claim is actually supported by evidence.",
      mechanics: [
        "Step 1 [Retrieve?]: Model decides if external retrieval is even needed.",
        "Step 2 [IsRel]: Evaluates each retrieved passage individually for relevance before drafting.",
        "Step 3 [IsSup]: Audits its own draft sentence-by-sentence against passages (Fully Supported / Partially / No Support).",
        "Step 4 [IsUse]: Scores final utility across candidate segments via beam search or critic prompt."
      ],
      solves: [
        "Catches subtle hallucinations where the retriever found the *right topic* (e.g., TitanSeal-9) but NOT the requested fact (tariff rate).",
        "Produces explicit groundedness audit trails."
      ],
      failsAt: [
        "Original Self-RAG requires fine-tuning reflection tokens (or multiple expensive LLM-as-judge calls via prompting).",
        "Higher latency per token stream."
      ],
      stack: ["Self-RAG Fine-tuned 7B/13B", "Critic Token Tags", "Groundedness Checkers", "TruLens / RAGAS"],
      steps: [
        { node: "decide", title: "1. [Retrieve?] Gate", desc: "LLM decides whether internal memory suffices or DB lookup is required." },
        { node: "isrel", title: "2. [IsRel] Filter", desc: "Generates parallel segments per chunk and drops passages marked Irrelevant." },
        { node: "issup", title: "3. [IsSup] Ground Check", desc: "Audits generated answer against citations; rejects unsupported guesses." },
        { node: "isuse", title: "4. [IsUse] Selection", desc: "Selects the highest-utility, fully supported final answer." }
      ]
    },
    {
      id: "graphrag",
      name: "GraphRAG, LightRAG & HippoRAG",
      era: "Era 3–4 · Structural & Relational Graphs",
      eraShort: "Era 3–4 · Structural",
      tagline: "Extract Entities & Edges into a Knowledge Graph; hop across docs & summarize communities.",
      color: "#8b5cf6",
      latency: "~900 ms (Heavy Indexing)",
      cost: "High Index / Med Query",
      complexity: 82,
      accuracy: 92,
      diagramType: "graphrag",
      oneLiner: "Breaks free from flat text chunks by mapping Entities and Relationships into a connected Knowledge Graph—unlocking multi-hop chains and corpus-wide global themes.",
      mechanics: [
        "GraphRAG (Microsoft): Extracts (Entity)-[Relation]->(Entity) triples, runs Leiden clustering to detect communities, and pre-summarizes communities for 'Global Search' across thousands of files.",
        "LightRAG (2024–25): Cuts GraphRAG's huge indexing cost via Dual-Level Retrieval—fetching low-level specific entities + high-level thematic concepts blended with vectors.",
        "HippoRAG (2024–25): Inspired by human hippocampal memory; executes fast Personalized PageRank (PPR) walks across KG nodes to link multi-hop clues in a single pass."
      ],
      solves: [
        "Nails 3-hop chains like Q2: ERR-409 -> Copper Seals -> NordicSeal AB -> TitanSeal-9 even when zero keywords overlap across DOC-1 and DOC-3!",
        "Answers global 'bird's-eye' questions (Q5) via community summaries."
      ],
      failsAt: [
        "Classic GraphRAG indexing burns massive LLM tokens extracting entities; updates require graph maintenance.",
        "Overkill for simple single-fact lookups."
      ],
      stack: ["Microsoft GraphRAG", "LightRAG", "HippoRAG 2", "Neo4j / NetworkX + Leiden"],
      steps: [
        { node: "extract", title: "1. Entity-Relation Graph", desc: "Builds nodes (X2, Copper Seal, NordicSeal AB, TitanSeal-9) + typed edges." },
        { node: "cluster", title: "2. Communities / Dual-Index", desc: "Groups dense clusters (Leiden summaries) or indexes entity+concept keys (LightRAG)." },
        { node: "traverse", title: "3. Multi-Hop / PPR Walk", desc: "Traverses edges 3 hops (Q2) or queries global community summaries (Q5)." },
        { node: "llm", title: "4. Relational Synthesis", desc: "LLM receives the complete connected subgraph + provenance." }
      ]
    },
    {
      id: "raptor",
      name: "RAPTOR (Tree RAG)",
      era: "Era 3 · Hierarchical Abstraction",
      eraShort: "Era 3–4 · Structural",
      tagline: "Cluster chunks recursively and summarize upward into a multi-level abstraction Tree.",
      color: "#a855f7",
      latency: "~450 ms",
      cost: "Med Index / Low Query",
      complexity: 70,
      accuracy: 84,
      diagramType: "raptor",
      oneLiner: "Organizes flat chunks into a semantic pyramid—leaf nodes hold granular details while parent summary nodes capture macro themes across entire corpora.",
      mechanics: [
        "Embeds all leaf chunks (Layer 0) and clusters semantically related chunks using UMAP + Gaussian Mixture Models (GMM) — allowing soft multi-cluster membership.",
        "Prompts an LLM to write concise abstractive summaries of each cluster (Layer 1).",
        "Repeats clustering & summarizing recursively up to Root concepts (Layer 2+).",
        "At query time ('Collapsed Tree Retrieval'), searches ALL tree levels simultaneously—retrieving fine details for Q1 and high-level summaries for Q5!"
      ],
      solves: [
        "Handles thematic, cross-document sensemaking (Q5) without needing complex Knowledge Graph schemas.",
        "Naturally supports both zoom-in (details) and zoom-out (big picture) queries in one flat index."
      ],
      failsAt: [
        "Abstracting summaries can blur strict entity links (unlike explicit GraphRAG edges for Q2).",
        "Adding new documents requires updating parent cluster summaries."
      ],
      stack: ["RAPTOR Tree Builder", "UMAP + GMM Clustering", "Collapsed Tree Vector Store"],
      steps: [
        { node: "leaves", title: "1. Leaf Chunks (L0)", desc: "Embeds raw NovaBrew chunks across all 6 documents." },
        { node: "cluster", title: "2. Soft GMM Clustering", desc: "Groups seal wear, recall notice, and vinegar tickets into thematic clusters." },
        { node: "summarize", title: "3. Recursive Tree (L1->L2)", desc: "LLM summarizes clusters upward into a top-level Reliability Overview node." },
        { node: "search", title: "4. Collapsed Tree Search", desc: "Searches leaves + summaries together; matches L2 abstract for Q5, L0 for Q1!" }
      ]
    },
    {
      id: "agentic",
      name: "Agentic RAG & Search-R1",
      era: "Era 4 · 2025–2026 Autonomous Frontier",
      eraShort: "Era 4 · 2025–26 Modern",
      tagline: "Think -> Search -> Read -> Pivot -> Verify loops with RL-trained search policies & MCP tools.",
      color: "#ec4899",
      latency: "1.5 s – 8 s",
      cost: "High ($$$$)",
      complexity: 95,
      accuracy: 96,
      diagramType: "agentic",
      oneLiner: "Turns retrieval from a static pipeline into an autonomous research analyst: the LLM plans sub-steps, calls standardized MCP tools, inspects gaps, adapts mid-flight, and learns optimal search policies via RL.",
      mechanics: [
        "Dynamic Tool Loop: LLM acts as a planner emitting iterative [THINK] -> [CALL TOOL: vector / SQL / graph / web] -> [OBSERVE] turns.",
        "RL-Trained RAG (Search-R1 / AgenticRag-R1, 2025–26): Instead of brittle hardcoded prompts, reasoning models are trained with GRPO/PPO Reinforcement Learning to master *when* to search, *how* to reformulate queries, and *when* to stop.",
        "MCP (Model Context Protocol): Universal plug-and-play schema exposing vector stores, Postgres, GitHub, and APIs through one unified agent interface.",
        "Agentic Stack & Episodic Memory: Tracks intermediate discoveries across hops and remembers successful resolution patterns."
      ],
      solves: [
        "Conquers arbitrary multi-hop puzzles (Q2), out-of-corpus web checks (Q3), and tool combinations (Q4/Q5) autonomously.",
        "Recovers gracefully when initial searches fail—just like a human researcher."
      ],
      failsAt: [
        "Highest latency & token burn (multiple reasoning + tool round-trips).",
        "Overkill for routine static questions like Q6 (pair with Adaptive Router!)."
      ],
      stack: ["Search-R1 / GRPO Reasoning", "MCP Servers", "LangGraph / Deep Research", "Mem0 / Stack Memory"],
      steps: [
        { node: "think", title: "1. Plan & Decompose", desc: "Model thinks: 'ERR-409 -> check manual first via MCP search_docs tool.'" },
        { node: "act", title: "2. Tool Call (Hop 1->2)", desc: "Reads 'copper seals' -> realizes supplier missing -> auto-fires search('copper seals supplier')." },
        { node: "memory", title: "3. Stack Memory & Hop 3", desc: "Logs NordicSeal AB in working memory -> queries recall -> discovers TitanSeal-9!" },
        { node: "verify", title: "4. Stop Policy & Verify", desc: "RL policy confirms all evidence gaps closed -> synthesizes cited answer." }
      ]
    },
    {
      id: "multimodal",
      name: "Multimodal RAG (ColPali)",
      era: "Era 4 · 2025–2026 Vision-First RAG",
      eraShort: "Era 4 · 2025–26 Modern",
      tagline: "Skip fragile OCR: embed raw PDF pages as VLM image patches and match via MaxSim.",
      color: "#f97316",
      latency: "~420 ms",
      cost: "Med ($$)",
      complexity: 76,
      accuracy: 91,
      diagramType: "multimodal",
      oneLiner: "Treats complex PDFs, engineering diagrams, bar charts, and tables as raw visual pages—using Vision-Language Models + ColBERT-style Late Interaction instead of brittle OCR.",
      mechanics: [
        "Zero-OCR Ingestion: Renders every PDF page (like DOC-5 seal chart) into an image and slices it into visual grid patches (e.g., 1024 patches/page).",
        "ColPali (PaliGemma + ColBERT): Uses a VLM to produce one contextualized multi-vector embedding per image patch—preserving spatial layout, axes, colors, and tables.",
        "Late Interaction (MaxSim): At query time, computes fine-grained token-to-patch similarity across every query word ('130°C', 'cost') and visual patch, then sums max matches.",
        "Passes the winning raw page image directly into a Multimodal VLM generator to read exact numbers visually."
      ],
      solves: [
        "Eliminates catastrophic OCR table scrambling on charts, schematics, invoices, and slide decks (nails Q4 effortlessly!).",
        "Indexing is often 5–10x faster than complex layout-parsing OCR pipelines."
      ],
      failsAt: [
        "Multi-vector patch storage uses noticeably more index RAM/disk than 1-vector-per-chunk storage (often mitigated with binary quantization).",
        "Not designed alone for 3-hop text reasoning across dozens of non-visual files."
      ],
      stack: ["ColPali / ColQwen2", "Byaldi / Vespa", "Qdrant Multi-Vector", "Gemini / GPT-4o Vision"],
      steps: [
        { node: "render", title: "1. PDF -> Page Image", desc: "Skips OCR completely; captures DOC-5 bar chart as visual pixels." },
        { node: "patch", title: "2. VLM Grid Patches", desc: "Vision encoder embeds each chart region (axes, bars, $38 label) as multi-vectors." },
        { node: "maxsim", title: "3. MaxSim Late Interaction", desc: "Matches query token '130°C' -> '140°C bar' and 'cost' -> '$38 label'." },
        { node: "vlm", title: "4. VLM Visual Read", desc: "Passes matched page image directly to VLM to read TitanSeal-9 ($38) accurately." }
      ]
    },
    {
      id: "cag",
      name: "CAG, Speculative & MemoRAG",
      era: "Era 4 · 2025–2026 Cache & Memory",
      eraShort: "Era 4 · 2025–26 Modern",
      tagline: "Preload stable knowledge into KV-Cache (L1 CAG), pair with L2 RAG, or accelerate via Draft-Verify.",
      color: "#06b6d4",
      latency: "~35 ms (CAG Hit!)",
      cost: "Ultra-Low / Query",
      complexity: 75,
      accuracy: 89,
      diagramType: "cag",
      oneLiner: "Challenges the rule that you must search every time: precomputes stable knowledge into the LLM's KV-Cache (CAG) for instant zero-retrieval inference, layered with RAG for dynamic data.",
      mechanics: [
        "CAG (Cache-Augmented Generation): Preloads an entire curated rulebook (e.g., DOC-4 Warranty) into the model's context once, runs a forward pass, and freezes the resulting Key-Value (KV) tensors in memory.",
        "Tiered Memory (2026 Standard): L1 Cache (CAG) serves instant (<50ms), zero-miss answers for stable rules; L2 Store (Hybrid/Graph RAG) handles huge, fast-changing, or ACL-restricted records.",
        "MemoRAG: Uses a lightweight long-context memory model over the whole corpus to generate clue drafts that guide precise retrieval.",
        "Speculative RAG: Fast small drafters generate candidate answers from subsets in parallel while a larger verifier checks consistency in one pass."
      ],
      solves: [
        "Zero retrieval errors and 10x lower latency on stable, high-frequency corporate guidelines (Q6).",
        "Beats naive 'dump everything into Long-Context every request' by avoiding repeated prefill token costs."
      ],
      failsAt: [
        "Pure CAG breaks once corpus exceeds context window or mutates every minute (cache invalidation cost).",
        "Requires prompt-prefix caching support on inference engine."
      ],
      stack: ["KV-Cache / Context Caching", "vLLM Prefix Cache", "MemoRAG", "Tiered L1/L2 Router"],
      steps: [
        { node: "preload", title: "1. Precompute KV-Cache", desc: "Offline forward pass freezes stable docs (DOC-4 warranty) into GPU KV tensors." },
        { node: "tier", title: "2. Tiered L1 / L2 Check", desc: "Static policy (Q6) hits L1 Cache directly; volatile recalls route to L2 RAG." },
        { node: "spec", title: "3. Speculative / Clue Draft", desc: "Optional fast drafter or MemoRAG clue accelerates verification." },
        { node: "llm", title: "4. Sub-50ms Answer", desc: "Zero retrieval latency and zero missed chunks on cached golden rules!" }
      ]
    }
  ],

  /* Helper mapping for traces across all 12 paradigms x 6 queries */
  traces: {
    Q1: {
      naive: {
        verdict: "partial",
        verdictLabel: "Partial / Ambiguous",
        retrieved: ["C1b (0.71)", "C2a (0.69)"],
        missed: ["C1a (Header missing!)"],
        traceSteps: [
          "Query embedded as dense vector — 'ERR-409' gets diluted into generic 'error' features.",
          "Fetches C1b ('If the valve displays ERR-409...') WITHOUT C1a ('Espresso X2'), plus noisy C2a.",
          "Prompt has orphaned instructions without verifying machine model match."
        ],
        output: "Flush the steam boiler with 2% citric acid for 90s; avoid vinegar. (Warning: retrieved chunk lacked machine title 'Espresso X2' — risky if multi-model docs exist!)"
      },
      hybrid: {
        verdict: "pass",
        verdictLabel: "Accurate & Crisp",
        retrieved: ["C1b (BM25 #1 + Rerank 0.96)", "C1a (Dense #2 + Rerank 0.88)"],
        missed: [],
        traceSteps: [
          "BM25 sparse index locks onto exact token 'ERR-409' (#1 rank).",
          "RRF fuses sparse + dense candidates; Cross-Encoder promotes C1b + C1a to Top-2.",
          "Drops C6 logs cleanly before LLM generation."
        ],
        output: "For Espresso X2 error ERR-409: flush the steam boiler with a 2% citric acid rinse for 90 seconds. Never use vinegar on the copper seals."
      },
      hyde: {
        verdict: "partial",
        verdictLabel: "Works, Extra Latency",
        retrieved: ["C1b (0.81)", "C1a (0.76)"],
        missed: [],
        traceSteps: [
          "LLM drafts hypothetical troubleshooting paragraph about espresso boiler error codes.",
          "Note: Draft doesn't know internal meaning of 'ERR-409', so exact-code signal weakens slightly.",
          "Retrieves C1b via semantic phrase 'flush boiler / error valve'."
        ],
        output: "Flush the Espresso X2 steam boiler with 2% citric acid for 90s and do not use vinegar on copper seals."
      },
      contextual: {
        verdict: "pass",
        verdictLabel: "Exact Context Restored",
        retrieved: ["[Context: Espresso X2] + C1b (0.95)"],
        missed: [],
        traceSteps: [
          "At index time, Contextualizer prepended '[Doc: NovaBrew Espresso X2 Troubleshooting]' directly onto C1b.",
          "Even single vector search matches BOTH 'Espresso X2' and 'ERR-409' inside one self-contained chunk!"
        ],
        output: "On the NovaBrew Espresso X2, clear ERR-409 by flushing the steam boiler with a 2% citric acid rinse for 90 seconds (avoid vinegar)."
      },
      adaptive: {
        verdict: "pass",
        verdictLabel: "Fast Single-Hop Route",
        retrieved: ["Route B -> Hybrid -> C1b + C1a"],
        missed: [],
        traceSteps: [
          "Router classifies Q1 as 'Single-Hop Technical Lookup' (skips expensive Graph/Agent loops).",
          "Dispatches Route B (Hybrid + Rerank) -> retrieves C1a + C1b in ~350ms."
        ],
        output: "Espresso X2 ERR-409 fix: 2% citric acid flush for 90s; never use vinegar on copper seals."
      },
      crag: {
        verdict: "pass",
        verdictLabel: "Verified & De-Noised",
        retrieved: ["C1b [CORRECT - Kept]", "C2a [IRRELEVANT - Stripped]"],
        missed: [],
        traceSteps: [
          "Evaluator grades C1b as CORRECT (0.94) and C2a as noise.",
          "Knowledge refinement strips extra sentences; passes crisp repair step only."
        ],
        output: "Verified fix for ERR-409: flush steam boiler with 2% citric acid for 90 seconds; avoid vinegar on copper seals."
      },
      selfrag: {
        verdict: "pass",
        verdictLabel: "[IsSup: Fully Supported]",
        retrieved: ["C1b [IsRel: Yes]"],
        missed: [],
        traceSteps: [
          "Emits [Retrieve: Yes] -> scores C1b as [IsRel: Relevant].",
          "Drafts repair instructions -> self-audits [IsSup: Fully Supported] & [IsUse: 5/5]."
        ],
        output: "Flush the steam boiler with 2% citric acid for 90 seconds. Do not use vinegar on copper seals. [Grounded: 100%]"
      },
      graphrag: {
        verdict: "pass",
        verdictLabel: "Accurate (Overkill)",
        retrieved: ["Node(ERR-409) -> Node(Espresso X2) + C1b"],
        missed: [],
        traceSteps: [
          "Local Graph Search anchors on entity 'ERR-409' and pulls neighbor 'Espresso X2' + text unit C1b.",
          "Works accurately, though heavier than Hybrid RAG for a 1-hop lookup."
        ],
        output: "For Espresso X2 ERR-409, run a 90-second 2% citric acid flush and avoid vinegar on copper seals."
      },
      raptor: {
        verdict: "pass",
        verdictLabel: "Leaf Node Match (L0)",
        retrieved: ["L0: C1b (0.87)", "L1: Boiler Summary"],
        missed: [],
        traceSteps: [
          "Collapsed tree search scans all layers simultaneously.",
          "Picks leaf chunk C1b for exact recipe plus L1 boiler context."
        ],
        output: "Flush the Espresso X2 boiler with 2% citric acid for 90 seconds; avoid vinegar on copper seals."
      },
      agentic: {
        verdict: "pass",
        verdictLabel: "Solved in 1 Tool Turn",
        retrieved: ["MCP search_docs('Espresso X2 ERR-409') -> C1a, C1b"],
        missed: [],
        traceSteps: [
          "[THINK]: Specific machine + error code -> single MCP hybrid lookup sufficient.",
          "[TOOL]: search_docs('Espresso X2 ERR-409') returns C1a + C1b.",
          "[STOP]: RL stop policy triggers immediately after 1 turn."
        ],
        output: "Flush the Espresso X2 steam boiler with a 2% citric acid rinse for 90 seconds; do not use vinegar on copper seals."
      },
      multimodal: {
        verdict: "partial",
        verdictLabel: "Needs Text Fallback",
        retrieved: ["DOC-1 Page Image (if rendered) / Text Chunk"],
        missed: [],
        traceSteps: [
          "DOC-1 is plain markdown, not a visual diagram—ColPali only shines if manuals are PDF pages.",
          "Paired with text retriever, still finds C1b."
        ],
        output: "Flush the steam boiler with a 2% citric acid rinse for 90 seconds; avoid vinegar."
      },
      cag: {
        verdict: "pass",
        verdictLabel: "L2 Hybrid Hit (Dynamic)",
        retrieved: ["L1 Cache Miss -> L2 Hybrid: C1a + C1b"],
        missed: [],
        traceSteps: [
          "L1 Cache holds static policy (DOC-4), not volatile troubleshooting manuals.",
          "Tiered router falls through to L2 Hybrid store -> retrieves C1a + C1b cleanly."
        ],
        output: "Espresso X2 ERR-409 fix: flush boiler with 2% citric acid for 90 seconds; avoid vinegar."
      }
    },

    Q2: {
      naive: {
        verdict: "fail",
        verdictLabel: "FAILS (Misses Hop 2 & 3!)",
        retrieved: ["C1b (0.78)", "C6a (0.72)"],
        missed: ["C2a (NordicSeal AB)", "C3a (TitanSeal-9!)"],
        traceSteps: [
          "Query mentions 'X2', 'ERR-409', 'steam', 'gasket' -> retrieves C1b and C6a.",
          "DOC-3 ('TitanSeal-9') never mentions X2 or ERR-409, so cosine score is near zero!",
          "LLM either suggests 'replace copper seals' (recalled!) or guesses."
        ],
        output: "FAILED: Based on the manual, check the copper seals on your Espresso X2. (Completely misses the Oct 2026 recall & TitanSeal-9 upgrade!)"
      },
      hybrid: {
        verdict: "fail",
        verdictLabel: "FAILS (Single-Hop Ceiling)",
        retrieved: ["C1b (Rerank 0.91)", "C6b (0.64 - lucky partial?)"],
        missed: ["C2a -> C3a Causal Recall Chain"],
        traceSteps: [
          "BM25 locks onto 'ERR-409' (C1b) and 'gasket' (C6b/C3a loosely), but misses bridge C2a ('NordicSeal AB').",
          "Cannot prove WHY TitanSeal-9 applies to Espresso X2 copper seals without Hop 2 (C2a)."
        ],
        output: "PARTIAL / UNVERIFIED: Mentions ERR-409 copper seals; lacks causal chain proving NordicSeal AB recall -> TitanSeal-9."
      },
      hyde: {
        verdict: "fail",
        verdictLabel: "FAILS (Cannot Invent Recall)",
        retrieved: ["C1b (0.83)", "C2a (0.68)"],
        missed: ["C3a (Recall target)"],
        traceSteps: [
          "Hypothetical doc guesses generic 'order OEM copper gasket' — has no idea NordicSeal issued an Oct 2026 recall.",
          "Fails to bridge to DOC-3."
        ],
        output: "FAILED: Recommends standard OEM copper seals because hypothetical draft lacked the hidden recall link."
      },
      contextual: {
        verdict: "fail",
        verdictLabel: "FAILS (Cross-Doc Blindness)",
        retrieved: ["[X2] C1b", "[X2] C2a"],
        missed: ["C3a (Separate Compliance Doc)"],
        traceSteps: [
          "Contextual headers keep C1b and C2a clear ('NovaBrew X2 -> NordicSeal AB').",
          "Still stops after 1 retrieval pass—never runs a second search for 'NordicSeal AB'!"
        ],
        output: "PARTIAL: Identifies copper seals come from NordicSeal AB, but stops one hop short of the TitanSeal-9 recall."
      },
      adaptive: {
        verdict: "pass",
        verdictLabel: "Routes to Multi-Hop Engine",
        retrieved: ["Router -> Route C (Multi-Hop) -> C1b, C2a, C3a"],
        missed: [],
        traceSteps: [
          "Router spots multi-constraint logic ('throws ERR-409 + leaks -> which replacement part?').",
          "Escalates from single-shot search to Route C iterative/graph pipeline -> pulls all 3 hops."
        ],
        output: "Order TitanSeal-9! Espresso X2 ERR-409 implicates copper seals from NordicSeal AB, whose batch NS-26B was recalled in favor of TitanSeal-9."
      },
      crag: {
        verdict: "partial",
        verdictLabel: "Detects Gap, Needs Re-Query",
        retrieved: ["C1b [AMBIGUOUS for 'replacement part']"],
        missed: ["C3a unless web/re-query triggers"],
        traceSteps: [
          "Evaluator sees C1b mentions 'copper seals' but does NOT name a replacement part -> grades AMBIGUOUS.",
          "Refines C1b; without iterative loop, struggles to jump across internal C2a->C3a."
        ],
        output: "PARTIAL: Flags that C1b alone doesn't name the replacement part; needs iterative or graph chaining to reach TitanSeal-9."
      },
      selfrag: {
        verdict: "partial",
        verdictLabel: "Refuses Unverified Guess",
        retrieved: ["C1b [IsRel]", "C2a [Partial]"],
        missed: ["C3a"],
        traceSteps: [
          "Self-RAG sees C1b has NO replacement SKU -> outputs [IsSup: Partially Supported] instead of making up a part number.",
          "Better safety than Naive RAG, though single-turn Self-RAG still needs a multi-hop loop."
        ],
        output: "SAFE PARTIAL: Identifies copper seals are implicated in ERR-409, notes supplier NordicSeal AB, and flags missing recall resolution in single pass."
      },
      graphrag: {
        verdict: "pass",
        verdictLabel: "NAILS 3-HOP GRAPH WALK!",
        retrieved: ["Edge 1: X2->Copper Seals", "Edge 2: ->NordicSeal AB", "Edge 3: ->TitanSeal-9"],
        missed: [],
        traceSteps: [
          "Anchors on Node(ERR-409) & Node(Espresso X2) -> traverses [USES] -> Node(Copper Seals).",
          "Hops [SUPPLIED_BY] -> Node(NordicSeal AB) via HippoRAG PageRank / Graph traversal.",
          "Hops [REPLACED_BY] -> Node(TitanSeal-9) in DOC-3! Zero keyword overlap required."
        ],
        output: "Order TitanSeal-9. Graph trace: Espresso X2 (ERR-409) -> uses Copper Seals -> supplied by NordicSeal AB -> NS-26B recalled -> replaced by TitanSeal-9."
      },
      raptor: {
        verdict: "partial",
        verdictLabel: "L1 Cluster Often Merges Seals",
        retrieved: ["L1: Seal Reliability Summary", "C1b", "C3a"],
        missed: ["Explicit C2a vendor proof"],
        traceSteps: [
          "L1 cluster summary groups copper seals + TitanSeal-9 tickets together.",
          "Surfaces TitanSeal-9, though explicit causal link via NordicSeal AB is softer than GraphRAG."
        ],
        output: "Points toward TitanSeal-9 via L1 Reliability Summary, though intermediate NordicSeal AB vendor proof is less explicit than GraphRAG."
      },
      agentic: {
        verdict: "pass",
        verdictLabel: "NAILS VIA 3 ITERATIVE LOOPS!",
        retrieved: ["Turn 1: C1b", "Turn 2: C2a", "Turn 3: C3a"],
        missed: [],
        traceSteps: [
          "[THINK 1]: Search ERR-409 -> finds C1b ('do not use vinegar on copper seals').",
          "[THINK 2]: Still don't know replacement part! Call MCP search('Espresso X2 copper seals') -> finds C2a ('NordicSeal AB').",
          "[THINK 3]: Check supplier issues! Call MCP search('NordicSeal AB') -> finds C3a ('recalled -> TitanSeal-9')!",
          "[VERIFY]: All 3 hops verified in stack memory -> emit final cited answer."
        ],
        output: "Order TitanSeal-9. Iterative trace: ERR-409 involves X2 copper seals (DOC-1), supplied by NordicSeal AB (DOC-2), whose batch NS-26B was recalled and replaced by TitanSeal-9 (DOC-3)."
      },
      multimodal: {
        verdict: "fail",
        verdictLabel: "Finds Specs, Misses Recall Link",
        retrieved: ["DOC-5 Spec Sheet"],
        missed: ["C2a -> C3a causal chain"],
        traceSteps: [
          "Visual search spots TitanSeal-9 as highest-rated seal on DOC-5 chart, but misses WHY NordicSeal AB batch NS-26B was recalled."
        ],
        output: "PARTIAL: Shows TitanSeal-9 is the upgraded seal on the chart, without proving the X2 -> NordicSeal AB recall link."
      },
      cag: {
        verdict: "partial",
        verdictLabel: "L1 Miss -> L2 Fallback",
        retrieved: ["L2 RAG Lookup"],
        missed: ["Depends on L2 engine"],
        traceSteps: [
          "Recall & supplier memos are volatile -> NOT in static L1 Cache.",
          "Requires L2 to be Graph or Agentic RAG to complete 3 hops."
        ],
        output: "Depends on L2 backend: L1 CAG correctly escalates dynamic recall queries to L2."
      }
    },

    Q3: {
      naive: {
        verdict: "fail",
        verdictLabel: "HALLUCINATES / GUESSES!",
        retrieved: ["C3a (0.66 - sees 'TitanSeal-9')", "C2a (0.58 - sees 'Gothenburg')"],
        missed: ["Live External Tariff Data"],
        traceSteps: [
          "Vector search blindly returns C3a & C2a because they mention 'TitanSeal-9' and 'Gothenburg (EU)'.",
          "LLM sees unrelated compliance text and often invents a plausible percentage or gives confusing non-answers."
        ],
        output: "HALLUCINATION RISK: 'TitanSeal-9 from Gothenburg is covered under the October 2026 compliance notice...' (Fails to admit data isn't in corpus!)"
      },
      hybrid: {
        verdict: "partial",
        verdictLabel: "Low Rerank Score, Risky Prompt",
        retrieved: ["C3a (Rerank 0.14 - very low!)"],
        missed: ["Web Fallback"],
        traceSteps: [
          "Cross-Encoder outputs tiny score (0.14) showing mismatch on 'tariff rate'.",
          "Without a threshold gate (like CRAG), it still hands C3a to the LLM."
        ],
        output: "RISK: Passes low-scoring C3a to LLM unless developer manually coded a score cutoff."
      },
      hyde: {
        verdict: "fail",
        verdictLabel: "DANGER: Hallucinates Tariff in Draft!",
        retrieved: ["C3a (0.61)"],
        missed: ["Real Tariff"],
        traceSteps: [
          "HyDE invents a fake paragraph claiming 'EU import tariff on gaskets is 4.5%'.",
          "Corpus still lacks tariff -> risk that generator echoes the fake HyDE bias or C3a noise."
        ],
        output: "FAILS: Missing from corpus; HyDE cannot conjure real-time external tariffs."
      },
      contextual: {
        verdict: "fail",
        verdictLabel: "Missing Data Remains Missing",
        retrieved: ["C3a (0.62)"],
        missed: ["Live Web Data"],
        traceSteps: [
          "Context headers clarify C3a is an internal compliance notice, not customs law.",
          "Still has no mechanism to go outside the 6 files."
        ],
        output: "Internal docs don't contain tariff rates; no external fallback built in."
      },
      adaptive: {
        verdict: "pass",
        verdictLabel: "Routes to Web Search Tool",
        retrieved: ["Router -> External Live Search"],
        missed: [],
        traceSteps: [
          "Router detects temporal cue ('today's EU import tariff') -> bypasses static internal manual.",
          "Routes directly to Live Web Search connector."
        ],
        output: "Routed externally: live customs tariff lookup fetched outside the 6 internal docs."
      },
      crag: {
        verdict: "pass",
        verdictLabel: "CRAG SHINES! (Blocks & Web Searches)",
        retrieved: ["C3a [INCORRECT -> DISCARDED]", "Live Web Search [TRIGGERED]"],
        missed: [],
        traceSteps: [
          "Initial retrieval brings back C3a ('TitanSeal-9 recall').",
          "CRAG Evaluator scores relevance = INCORRECT (contains 0 tariff info)!",
          "Discards internal chunks completely -> triggers Web Search fallback for current EU HS gasket tariff!"
        ],
        output: "CORRECTION TRIGGERED: Internal docs scored INCORRECT for EU tariffs. Discarded noisy chunks and fetched live EU customs tariff schedule via Web Search."
      },
      selfrag: {
        verdict: "pass",
        verdictLabel: "Zero Hallucination ([IsSup: False])",
        retrieved: ["C3a [IsRel: Irrelevant]"],
        missed: [],
        traceSteps: [
          "Grades C3a with [IsRel: Irrelevant] token.",
          "Blocks unsupported generation via [IsSup: No Support] -> cleanly abstains instead of lying!"
        ],
        output: "SAFE ABSTENTION: 'The NovaBrew knowledge base contains no information about today's EU import tariff rates for TitanSeal-9.' [IsSup: False]"
      },
      graphrag: {
        verdict: "partial",
        verdictLabel: "Recognizes Missing Edge",
        retrieved: ["Node(TitanSeal-9) - No tariff property"],
        missed: ["Live Web"],
        traceSteps: [
          "KG finds TitanSeal-9 and NordicSeal AB (Gothenburg), confirms zero tariff edges exist."
        ],
        output: "Graph confirms TitanSeal-9 exists in corpus, but no tariff relationship is stored."
      },
      raptor: {
        verdict: "fail",
        verdictLabel: "No External Grounding",
        retrieved: ["L1/L0 Compliance Docs"],
        missed: ["Live Web"],
        traceSteps: [
          "Tree holds summaries of internal docs only; lacks external fallback."
        ],
        output: "Cannot answer live tariffs without adding CRAG/Agent web fallback."
      },
      agentic: {
        verdict: "pass",
        verdictLabel: "Self-Pivots to Live Web Tool",
        retrieved: ["MCP internal_docs -> Empty -> MCP web_search()"],
        missed: [],
        traceSteps: [
          "[THINK]: Check internal corpus for tariff first -> finds zero matches.",
          "[PIVOT]: 'Not in internal docs; query live external web_search MCP tool for EU gasket HS tariff.'",
          "[VERIFY]: Grounds answer strictly in live external result."
        ],
        output: "Verified internally that tariff isn't stored; autonomously called live Web Search MCP tool to retrieve current EU import tariff rate."
      },
      multimodal: {
        verdict: "fail",
        verdictLabel: "DOC-5 Shows Retail Price, Not Tariff",
        retrieved: ["DOC-5 ($38 unit price)"],
        missed: ["Tariff %"],
        traceSteps: [
          "Reads $38 from chart, which is unit price, NOT import tariff rate."
        ],
        output: "Finds unit cost ($38) on spec sheet, cannot answer today's customs tariff."
      },
      cag: {
        verdict: "fail",
        verdictLabel: "Out-of-Scope for Static Cache",
        retrieved: ["L1 Cache Miss -> Needs Web"],
        missed: ["Live Data"],
        traceSteps: [
          "Live daily tariff rates cannot be pre-cached in static KV memory; requires live web tool."
        ],
        output: "Bypasses L1 Cache; must escalate to live retrieval."
      }
    },

    Q4: {
      naive: {
        verdict: "fail",
        verdictLabel: "FAILS (Blind to Chart Bars!)",
        retrieved: ["C3a (0.64 - mentions '110°C' & 'TitanSeal-9')"],
        missed: ["DOC-5 Visual Bar Values (140°C / $38)"],
        traceSteps: [
          "Plain text splitter either skips the embedded chart image in DOC-5 or extracts garbled OCR labels.",
          "Cannot read '$38' or '140°C' bar height."
        ],
        output: "FAILED: Mentions TitanSeal-9 replaced a 110°C-warping gasket, but cannot tell you its 140°C rating or $38 price!"
      },
      hybrid: {
        verdict: "fail",
        verdictLabel: "FAILS (No Vision Index)",
        retrieved: ["C3a (Rerank 0.61)"],
        missed: ["DOC-5 Chart Image"],
        traceSteps: [
          "Both BM25 and Dense text vectors only scan extracted strings—chart pixels remain invisible."
        ],
        output: "FAILED: Missing $38 cost and 140°C rating trapped inside the PDF bar chart."
      },
      hyde: {
        verdict: "fail",
        verdictLabel: "FAILS (Text-Only)",
        retrieved: ["C3a"],
        missed: ["DOC-5 Visual Data"],
        traceSteps: [
          "HyDE only transforms text queries into text passages; cannot parse visual bars."
        ],
        output: "FAILED: Text-only pipeline misses chart numbers."
      },
      contextual: {
        verdict: "fail",
        verdictLabel: "FAILS Without VLM Captioning",
        retrieved: ["C3a"],
        missed: ["DOC-5 Chart"],
        traceSteps: [
          "Unless paired with an LLM image-captioner at ingestion time, text chunking misses PDF graphics."
        ],
        output: "FAILED unless visual captioning was pre-run."
      },
      adaptive: {
        verdict: "pass",
        verdictLabel: "Routes to Vision Store",
        retrieved: ["Router -> ColPali Vision Index -> DOC-5"],
        missed: [],
        traceSteps: [
          "Router detects spec-sheet / pricing lookup -> dispatches Multimodal Vision retriever.",
          "Pulls DOC-5 page image and reads via VLM."
        ],
        output: "TitanSeal-9 survives up to 140°C (exceeding 130°C) and costs $38."
      },
      crag: {
        verdict: "partial",
        verdictLabel: "Grades Text Incomplete",
        retrieved: ["C3a [AMBIGUOUS - No Price]"],
        missed: ["DOC-5 unless visual tool connected"],
        traceSteps: [
          "CRAG notices C3a lacks price & 130°C spec -> flags AMBIGUOUS instead of hallucinating a price."
        ],
        output: "Blocks bad guess; needs visual retriever or web fallback for chart price."
      },
      selfrag: {
        verdict: "partial",
        verdictLabel: "Abstains on Missing Price",
        retrieved: ["C3a [Partially Supported]"],
        missed: ["$38 visual price"],
        traceSteps: [
          "Self-RAG confirms C3a doesn't mention cost -> outputs [IsSup: No] for price instead of inventing $25."
        ],
        output: "Safe partial: refuses to fabricate the missing $38 price."
      },
      graphrag: {
        verdict: "partial",
        verdictLabel: "Unless VLM-Ingested, Misses Chart",
        retrieved: ["Node(TitanSeal-9)"],
        missed: ["Chart prices unless VLM-extracted"],
        traceSteps: [
          "Standard text GraphRAG misses image-only chart values unless multimodal extraction populated the KG."
        ],
        output: "Knows TitanSeal-9 exists, lacks chart price without multimodal ingestion."
      },
      raptor: {
        verdict: "fail",
        verdictLabel: "Text Tree Only",
        retrieved: ["L0 C3a"],
        missed: ["DOC-5 Image"],
        traceSteps: [
          "Standard text RAPTOR ignores un-OCR'd chart figures."
        ],
        output: "Misses chart specs."
      },
      agentic: {
        verdict: "pass",
        verdictLabel: "Calls Visual PDF Tool!",
        retrieved: ["MCP inspect_pdf_visual('seal_specs_page.pdf') -> DOC-5"],
        missed: [],
        traceSteps: [
          "[THINK]: Text docs mention TitanSeal-9 but lack price -> check PDF spec sheet visually.",
          "[TOOL]: Calls Multimodal VLM page reader on DOC-5 -> extracts bar labels directly."
        ],
        output: "TitanSeal-9 survives up to 140°C and costs $38 (extracted visually from seal_specs_page.pdf)."
      },
      multimodal: {
        verdict: "pass",
        verdictLabel: "COLPALI SHINES! (Zero OCR)",
        retrieved: ["DOC-5 Patch #14 ('140°C') + Patch #18 ('$38')"],
        missed: [],
        traceSteps: [
          "ColPali never ran OCR! DOC-5 was indexed directly as visual page patches.",
          "MaxSim Late Interaction matches query tokens ['130°C', 'survives', 'cost'] to the tallest chart bar & '$38' label.",
          "Passes raw DOC-5 image directly to VLM -> reads exact answer."
        ],
        output: "TitanSeal-9 is the only seal rated above 130°C (140°C max rating) at a unit cost of $38."
      },
      cag: {
        verdict: "pass",
        verdictLabel: "Works If Image Pre-Cached in Context",
        retrieved: ["KV-Cache (if multimodal prefix cached)"],
        missed: [],
        traceSteps: [
          "If DOC-5 spec image was preloaded into Multimodal KV-Cache, answers in <80ms; otherwise misses."
        ],
        output: "TitanSeal-9 (140°C, $38) if DOC-5 image is part of cached multimodal prefix."
      }
    },

    Q5: {
      naive: {
        verdict: "fail",
        verdictLabel: "FAILS (Tunnel Vision: Top-2 Only)",
        retrieved: ["C6a (0.68)", "C6b (0.65)"],
        missed: ["DOC-1, DOC-3, DOC-4, C6c"],
        traceSteps: [
          "Top-k=2 grabs two review snippets and completely ignores the recall notice, manual, and warranty denial pattern!",
          "Classic 'Forest vs. Trees' failure of Naive RAG."
        ],
        output: "INCOMPLETE: 'Customers experienced uneven steaming with copper seals and swapped to TitanSeal-9.' (Misses vinegar warranty denials & Oct 2026 recall!)"
      },
      hybrid: {
        verdict: "fail",
        verdictLabel: "FAILS (Top-K Limit)",
        retrieved: ["C6a, C6b, C6c"],
        missed: ["Macro synthesis across DOC-1..DOC-4"],
        traceSteps: [
          "Even great reranking only pulls Top-3 chunks—impossible to synthesize themes across an entire 1,000-doc corpus."
        ],
        output: "INCOMPLETE: Summarizes only the 3 field tickets while missing engineering and recall patterns."
      },
      hyde: {
        verdict: "fail",
        verdictLabel: "Too Broad for Single Vector",
        retrieved: ["C6a, C3a"],
        missed: ["Full corpus coverage"],
        traceSteps: [
          "A single hypothetical summary still retrieves only Top-K chunks."
        ],
        output: "INCOMPLETE: Captures partial themes only."
      },
      contextual: {
        verdict: "fail",
        verdictLabel: "Better Chunks, Still Top-K",
        retrieved: ["C6a, C6b, C3a"],
        missed: ["Full corpus aggregation"],
        traceSteps: [
          "Contextual tags help retrieval precision, not corpus-wide aggregation."
        ],
        output: "Partial synthesis only."
      },
      adaptive: {
        verdict: "pass",
        verdictLabel: "Routes to Global / Tree Engine",
        retrieved: ["Router -> RAPTOR / Graph Global Search"],
        missed: [],
        traceSteps: [
          "Router flags 'across all logs and notices' as a Global Sensemaking query -> routes away from Top-K vector search to RAPTOR/Graph Global."
        ],
        output: "Synthesizes all 3 systemic themes cleanly across engineering, compliance, and field logs."
      },
      crag: {
        verdict: "partial",
        verdictLabel: "Refines Top-K, Still Narrow",
        retrieved: ["C6a, C6b, C6c [Verified]"],
        missed: ["Corpus-wide macro summaries"],
        traceSteps: [
          "CRAG validates chunks it fetched, but doesn't pre-build corpus-level summaries."
        ],
        output: "Clean summary of fetched logs, missing full cross-corpus hierarchy."
      },
      selfrag: {
        verdict: "partial",
        verdictLabel: "Accurate on Subset Only",
        retrieved: ["C6a, C6b [IsSup: Yes]"],
        missed: ["Unfetched docs"],
        traceSteps: [
          "Self-RAG ensures high faithfulness to fetched passages, not total corpus recall."
        ],
        output: "Well-grounded partial summary."
      },
      graphrag: {
        verdict: "pass",
        verdictLabel: "GLOBAL COMMUNITY SEARCH SHINES!",
        retrieved: ["Community C0 (Seals & Recall)", "Community C1 (Descaling & Warranty)"],
        missed: [],
        traceSteps: [
          "Bypasses local chunk Top-K! Runs Map-Reduce across pre-computed Leiden Community Summaries (C0 & C1).",
          "Synthesizes every relationship across all 6 documents holistically."
        ],
        output: "Top 3 Systemic Themes: (1) Copper seal heat-warping (>110°C) & Oct 2026 NordicSeal recall; (2) Proven stabilization via TitanSeal-9 migration; (3) Customer vinegar descaling causing corrosion & warranty denials."
      },
      raptor: {
        verdict: "pass",
        verdictLabel: "RAPTOR TREE SUMMARY SHINES!",
        retrieved: ["L2 Root Overview", "L1 Seals Cluster", "L1 Policy Cluster"],
        missed: [],
        traceSteps: [
          "Collapsed Tree Search immediately matches Layer-2 & Layer-1 abstractive summary nodes!",
          "Captures the exact big-picture themes across all 6 files using only 3 summary tokens blocks."
        ],
        output: "Holistic Summary (via L2/L1 Tree Nodes): (1) Copper seal thermal wear & NordicSeal recall; (2) TitanSeal-9 field resolution; (3) Vinegar misuse driving warranty denials."
      },
      agentic: {
        verdict: "pass",
        verdictLabel: "Scans All Files Iteratively",
        retrieved: ["MCP list_docs() -> batch_summarize(DOC-1..6)"],
        missed: [],
        traceSteps: [
          "[THINK]: Global corpus question -> can't rely on Top-3 search; call list_docs() & scan systematically.",
          "[SYNTHESIZE]: Merges engineering, recall, warranty, and tickets into 3 crisp themes."
        ],
        output: "Systematic synthesis across all 6 docs: (1) NordicSeal copper seal warping/recall, (2) TitanSeal-9 fix, (3) Vinegar warranty exclusions."
      },
      multimodal: {
        verdict: "partial",
        verdictLabel: "Reads Visual Specs, Misses Global Text",
        retrieved: ["DOC-5 Chart"],
        missed: ["Ticket themes"],
        traceSteps: [
          "Great at visual layout pages, not built for text-wide cluster aggregation."
        ],
        output: "Partial view focused on spec chart."
      },
      cag: {
        verdict: "pass",
        verdictLabel: "Great for Small Preloaded Corpus!",
        retrieved: ["Full Tiny Corpus in KV-Cache"],
        missed: [],
        traceSteps: [
          "Because NovaBrew's full 6-doc set fits inside one context window, preloading all 6 into CAG lets the LLM attend across everything at once!"
        ],
        output: "Instant full-corpus synthesis (works whenever total corpus fits inside the KV-Cache budget!)."
      }
    },

    Q6: {
      naive: {
        verdict: "pass",
        verdictLabel: "Accurate (Simple 1-Fact Match)",
        retrieved: ["C4a (0.89)"],
        missed: [],
        traceSteps: [
          "Exact semantic match between query and C4a ('Descaling damage caused by vinegar voids warranty').",
          "One of the rare cases where Naive RAG works cleanly!"
        ],
        output: "Yes — descaling damage caused by vinegar voids the 2-year warranty."
      },
      hybrid: {
        verdict: "pass",
        verdictLabel: "Accurate (~350ms)",
        retrieved: ["C4a (Rerank 0.98)"],
        missed: [],
        traceSteps: [
          "Both BM25 and Dense rank C4a #1; Cross-Encoder confirms 0.98."
        ],
        output: "Yes — vinegar descaling damage voids the 2-year NovaBrew warranty."
      },
      hyde: {
        verdict: "pass",
        verdictLabel: "Works, Unneeded LLM Overhead",
        retrieved: ["C4a (0.90)"],
        missed: [],
        traceSteps: [
          "Generating a hypothetical doc wastes 400ms on an already direct question."
        ],
        output: "Yes — vinegar damage voids the 2-year warranty."
      },
      contextual: {
        verdict: "pass",
        verdictLabel: "Accurate",
        retrieved: ["[Warranty Policy] C4a (0.94)"],
        missed: [],
        traceSteps: [
          "C4a is already a crisp single policy block."
        ],
        output: "Yes — descaling damage caused by vinegar voids the 2-year warranty."
      },
      adaptive: {
        verdict: "pass",
        verdictLabel: "Routes to Zero-Retrieval Cache!",
        retrieved: ["Route A -> L1 Policy Cache (<50ms)"],
        missed: [],
        traceSteps: [
          "Router identifies stable policy FAQ -> skips vector DB and reranker entirely!",
          "Hits L1 cached context directly."
        ],
        output: "Yes — per warranty.md, vinegar descaling damage voids the 2-year warranty. (Served in <50ms!)"
      },
      crag: {
        verdict: "pass",
        verdictLabel: "Verified [CORRECT]",
        retrieved: ["C4a [CORRECT]"],
        missed: [],
        traceSteps: [
          "Grades C4a = CORRECT immediately; no web search needed."
        ],
        output: "Yes — vinegar descaling damage voids the 2-year warranty."
      },
      selfrag: {
        verdict: "pass",
        verdictLabel: "[IsSup: Fully Supported]",
        retrieved: ["C4a [IsRel: Yes]"],
        missed: [],
        traceSteps: [
          "Confirms C4a is relevant and answer is 100% supported."
        ],
        output: "Yes — vinegar descaling damage voids the 2-year warranty."
      },
      graphrag: {
        verdict: "pass",
        verdictLabel: "Accurate (Huge Overkill)",
        retrieved: ["Node(Warranty) + C4a"],
        missed: [],
        traceSteps: [
          "Works accurately, though running a graph query for a 1-sentence FAQ wastes compute."
        ],
        output: "Yes — vinegar descaling damage voids the 2-year warranty."
      },
      raptor: {
        verdict: "pass",
        verdictLabel: "Leaf Match (Overkill)",
        retrieved: ["L0: C4a"],
        missed: [],
        traceSteps: [
          "Retrieves L0 leaf C4a accurately."
        ],
        output: "Yes — vinegar descaling damage voids the 2-year warranty."
      },
      agentic: {
        verdict: "pass",
        verdictLabel: "Works, Too Slow for FAQs",
        retrieved: ["Turn 1: C4a -> Stop"],
        missed: [],
        traceSteps: [
          "Even 1 agentic reasoning step costs ~1s vs 40ms for CAG."
        ],
        output: "Yes — vinegar descaling damage voids the 2-year warranty."
      },
      multimodal: {
        verdict: "pass",
        verdictLabel: "Falls Back to Text C4a",
        retrieved: ["C4a"],
        missed: [],
        traceSteps: [
          "Text policy query doesn't require visual patch matching."
        ],
        output: "Yes — vinegar descaling damage voids the 2-year warranty."
      },
      cag: {
        verdict: "pass",
        verdictLabel: "CAG SHINES! (<40ms, Zero Search)",
        retrieved: ["L1 Precomputed KV-Cache [DOC-4 Hit!]"],
        missed: [],
        traceSteps: [
          "DOC-4 (Static Warranty Policy) is already frozen in GPU KV-Cache!",
          "Zero vector DB lookup, zero BM25 scan, zero reranker latency — direct attention decode in ~35ms!"
        ],
        output: "INSTANT (<40ms): Yes — per NovaBrew's 2-year warranty policy (DOC-4), descaling damage caused by vinegar voids coverage."
      }
    }
  },

  spotDifferences: [
    {
      title: "CRAG vs. Self-RAG",
      tag: "Quality Control Gates",
      leftName: "CRAG (Corrective RAG)",
      leftDesc: "External evaluator BEFORE generation grades retrieved docs (Correct / Ambiguous / Incorrect). On failure, strips noise & triggers Web Search.",
      rightName: "Self-RAG (Reflective)",
      rightDesc: "Internal reflection tags DURING generation ([Retrieve?], [IsRel], [IsSup], [IsUse]) audit whether each generated claim is actually supported by context.",
      takeaway: "CRAG fixes bad retrieval via external fallback; Self-RAG audits the LLM's own output faithfulness."
    },
    {
      title: "GraphRAG vs. LightRAG vs. HippoRAG",
      tag: "Graph Paradigms",
      leftName: "Microsoft GraphRAG",
      leftDesc: "Extracts rich entity graphs + Leiden hierarchical communities + pre-computed summaries. Unbeatable for global 'bird's-eye' queries, costly to index.",
      rightName: "LightRAG & HippoRAG",
      rightDesc: "LightRAG uses dual-level (entity + concept) key-value graph indexing to slash token costs 10x. HippoRAG uses Personalized PageRank (PPR) for blazing fast multi-hop walks.",
      takeaway: "Use GraphRAG for deep corpus-wide synthesis; LightRAG/HippoRAG for fast, affordable multi-hop production QA."
    },
    {
      title: "Contextual Retrieval vs. Late Chunking vs. Small-to-Big",
      tag: "Chunking Evolution",
      leftName: "Contextual & Small-to-Big",
      leftDesc: "Contextual Retrieval asks an LLM to prepend a 1-sentence doc summary to each chunk. Small-to-Big indexes tiny child chunks but swaps in the larger parent block at prompt time.",
      rightName: "Late Chunking",
      rightDesc: "Flips the order: runs the ENTIRE document through a long-context embedding model first so every token vector absorbs global context, THEN pools/slices into chunks.",
      takeaway: "All three eliminate orphan pronoun/header bugs like C1b without changing the retriever API."
    },
    {
      title: "RAG vs. CAG vs. Long-Context",
      tag: "Memory Architecture",
      leftName: "Pure Long-Context & CAG",
      leftDesc: "Long-Context stuffs all docs every prompt (slow/pricey). CAG pre-computes the KV-Cache once for stable golden rules (<50ms latency, zero retrieval errors).",
      rightName: "Tiered L1 CAG + L2 RAG",
      rightDesc: "2026 Enterprise Standard: L1 CAG holds unchanging policies/FAQs in KV-Cache; L2 RAG dynamically retrieves across millions of changing or permissioned docs.",
      takeaway: "CAG didn't kill RAG—they merged into L1 Cache (fast/static) + L2 Retrieval (massive/live)."
    },
    {
      title: "Scripted Agentic RAG vs. Search-R1 + MCP",
      tag: "2025–2026 Frontier",
      leftName: "Prompted Agentic Loops",
      leftDesc: "Developer hardcodes LangGraph loops & brittle custom wrappers; relies on general prompting to decide when to retry.",
      rightName: "RL-Trained Search-R1 + MCP",
      rightDesc: "Model learns optimal search/reformulate/stop policies via Reinforcement Learning (GRPO/PPO) and plugs cleanly into Vector, SQL, and Web sources via MCP.",
      takeaway: "Modern RAG treats 'searching' as a learned reasoning skill over a standardized tool protocol (MCP)."
    }
  ],

  roadmap: [
    {
      stage: "Stage 1",
      title: "Foundations — Build Naive RAG to See How It Breaks",
      duration: "Week 1",
      color: "#64748b",
      bullets: [
        "Learn token/character chunking, dense embeddings (Bi-Encoders), and cosine similarity.",
        "Build a tiny 50-line Naive RAG script and intentionally test it with exact SKUs (ERR-409) & 2-hop questions so you SEE the failure modes firsthand."
      ],
      unlock: "Concepts: Chunking, Vectors, Top-K, Context Window."
    },
    {
      stage: "Stage 2",
      title: "Production Baseline — Precision Retrieval & Context Prep",
      duration: "Week 2",
      color: "#2563eb",
      bullets: [
        "Combine Dense Vector + Sparse BM25 via Reciprocal Rank Fusion (RRF).",
        "Add a Cross-Encoder Reranker (Top-25 -> Top-5) and apply Contextual Retrieval or Small-to-Big chunking so chunks never orphan their headings.",
        "Experiment with HyDE / Query Expansion when users write vague queries."
      ],
      unlock: "Concepts: Hybrid Search, BM25, RRF, Cross-Encoder, Contextual Retrieval."
    },
    {
      stage: "Stage 3",
      title: "Quality Gates, Routing & Evaluation",
      duration: "Week 3",
      color: "#10b981",
      bullets: [
        "Add an Adaptive Complexity Router so simple questions skip heavy pipelines.",
        "Implement CRAG relevance grading (Web Fallback on bad retrievals) & Self-RAG groundedness checks.",
        "Measure quantitatively with RAGAS metrics: Faithfulness, Answer Relevance, Context Precision & Recall."
      ],
      unlock: "Concepts: Adaptive Routing, CRAG, Self-RAG, RAGAS Evals."
    },
    {
      stage: "Stage 4",
      title: "Structural Knowledge & Multimodal Documents",
      duration: "Week 4",
      color: "#8b5cf6",
      bullets: [
        "Build a Knowledge Graph (LightRAG / HippoRAG / GraphRAG) for multi-hop entities and global themes.",
        "Learn RAPTOR recursive tree abstraction for long reports.",
        "Replace brittle PDF OCR with Vision-first ColPali + MaxSim late interaction on charts and tables."
      ],
      unlock: "Concepts: Knowledge Graphs, Leiden Communities, RAPTOR, ColPali."
    },
    {
      stage: "Stage 5",
      title: "2025–2026 Frontier — CAG, Agentic Search-R1 & MCP",
      duration: "Week 5+",
      color: "#ec4899",
      bullets: [
        "Design Tiered Memory: L1 CAG (KV-Cache) for stable golden guidelines + L2 Hybrid/Graph RAG for live data.",
        "Build iterative Think -> Search -> Verify loops with Agentic stack memory and MCP (Model Context Protocol) servers.",
        "Study RL-trained search reasoning (Search-R1 / Deep Research) where models learn when to query and stop."
      ],
      unlock: "Concepts: KV-Caching (CAG), Speculative RAG, MCP, RL Search Policies."
    }
  ]
};
