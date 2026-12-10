import type { CategoryMeta, Project, ProjectCategory } from "@/types/content";

/**
 * Project case studies.
 *
 * Content rules:
 * - Only facts Arnav has provided are written as plain statements.
 * - Anything that still needs real detail (metrics, screenshots, links)
 *   is marked `pending: true` or set to null, and renders as a visible
 *   placeholder instead of invented content.
 *
 * To add a project: append an object to `projects`. The gallery, case-study
 * page, sitemap, command palette and architecture explorer pick it up.
 */

export const categories: CategoryMeta[] = [
  { id: "software-engineering", label: "Software engineering" },
  { id: "data-analytics", label: "Data analytics" },
  { id: "artificial-intelligence", label: "AI" },
];

export const projects: Project[] = [
  {
    slug: "interview-mirror",
    title: "Interview Mirror",
    tagline:
      "An AI mock interviewer that runs entirely in your browser: it asks questions out loud, listens, asks a follow-up and coaches your answer.",
    context: "Independent project",
    categories: ["artificial-intelligence", "software-engineering"],
    domain: "On-device AI, speech, computer vision",
    status: null,
    featured: true,
    preview: "mirror",
    technologies: [
      "TypeScript",
      "React",
      "Vite",
      "Transformers.js",
      "Whisper",
      "WebLLM",
      "WebGPU",
      "MediaPipe",
      "Web Audio",
      "Vitest",
      "Playwright",
      "GitHub Actions",
    ],
    overview:
      "A practice tool for job interviews. It reads a question aloud, records your answer on camera, and then three AI models running on your own device review it: Whisper transcribes the answer, a small language model checks its structure and asks a follow-up about what you said, and MediaPipe face tracking estimates your eye contact. There is no server and nothing is uploaded, so it costs nothing to run.",
    problem:
      "Practising interviews alone gives you no feedback, and most AI interview tools send your voice and video to a server and charge for it. I wanted a mock interviewer that reacts to what you actually said, measures delivery honestly, and keeps the recording on the candidate's own computer.",
    approach: [
      {
        text: "Captures raw microphone samples with an AudioWorklet while you speak and resamples them to 16 kHz, instead of decoding the compressed recording afterwards. The recording is kept only for replay.",
      },
      {
        text: "Transcribes with OpenAI's open-source Whisper (base.en, 8-bit) through Transformers.js in a Web Worker, so the page stays responsive while it works.",
      },
      {
        text: "Runs an open language model (Qwen 2.5 1.5B or Llama 3.2 3B) on the GPU with WebLLM. Its reply is constrained to a JSON schema, and a rubric part only counts as covered if the quote it gives really appears in the transcript.",
      },
      {
        text: "Estimates eye contact from MediaPipe face landmarks: head rotation from the face's transform matrix plus where each iris sits in its eye, sampled five times a second. Look-aways under 1.5 seconds are treated as glances.",
      },
      {
        text: "Measures delivery with rules rather than guesses: pauses from the audio's loudness against a threshold that adapts to the room, pace from first word to last, and filler words matched in context ('like' counts in 'it was, like, slow' but not in 'I like Python').",
      },
    ],
    contributions: [
      { text: "Designed and built the whole application independently." },
      {
        text: "Behavioural, technical and opening question sets, plus custom questions pasted from a job posting, each with its own rubric.",
      },
      {
        text: "AI follow-up questions inserted into the interview as it runs, with a time limit and a skip button so a slow model never blocks you.",
      },
      {
        text: "A report with replay, a highlighted transcript, the interviewer's notes and an eye-contact strip where each look-away jumps to that moment in the video.",
      },
      {
        text: "Progress saved in the browser with trends over time, and a Markdown export of each session.",
      },
    ],
    challenges: [
      {
        text: "On my own laptop every answer failed with 'Unable to decode audio data', because decoding a browser recording fails on some browser and driver combinations. I replaced decoding with raw capture through an AudioWorklet, and recording now waits until the microphone tap is ready.",
      },
      {
        text: "Small language models sometimes invent quotes to justify a score. The app checks every quote against the transcript, drops invented ones and marks that rubric part as missing.",
      },
      {
        text: "Averaging the two irises' positions cancelled out sideways glances (one eye left of centre, the other right). Using the mean of each eye's distance from centre fixed it.",
      },
      {
        text: "The models are large downloads. They load in Web Workers with progress shown, and the app still gives transcript, delivery and eye-contact feedback when a device has no WebGPU for the language model.",
      },
    ],
    evaluation: [
      {
        text: "49 unit tests cover filler and hedge matching, pause timing, pace and length ratings, quote checking of the AI's reply, eye-contact geometry and saved sessions.",
      },
      {
        text: "3 Playwright browser tests run the full flow with Chrome's fake camera and microphone: answering, the AI follow-up, the report, eye-contact markers and a denied microphone. These tests swap the three models for fixed replies, so they check the app around the models, not the models' quality.",
      },
      {
        text: "GitHub Actions runs lint, build, unit tests and browser tests on every push.",
      },
      {
        text: "Limitations: small language models are far weaker than ChatGPT-class models, Whisper tidies up some 'um's so filler counts are a minimum, eye contact is an estimate rather than real eye tracking, it is English only, and I haven't measured whether it improves real interview outcomes.",
      },
    ],
    architecture: {
      summary:
        "Everything runs in the browser. The microphone feeds a timing analysis and Whisper; the transcript feeds rule-based delivery checks and the language model; the camera feeds face tracking. The report combines all three.",
      layers: ["Input", "Models", "Analysis", "Output"],
      nodes: [
        {
          id: "capture",
          label: "Camera and microphone",
          tech: "getUserMedia · AudioWorklet",
          layer: 0,
          role: "Raw microphone samples for analysis and a MediaRecorder clip for replay. Recordings stay in the page's memory and are never uploaded.",
        },
        {
          id: "whisper",
          label: "Speech to text",
          tech: "Whisper base.en · Transformers.js",
          layer: 1,
          role: "Transcribes each answer with WebAssembly in a Web Worker, while you move on to the next question.",
        },
        {
          id: "face",
          label: "Face tracking",
          tech: "MediaPipe Face Landmarker",
          layer: 1,
          role: "478 face points and head rotation, five times a second while you answer, turned into an eye-contact share and a list of look-aways.",
        },
        {
          id: "delivery",
          label: "Delivery analysis",
          tech: "TypeScript rules",
          layer: 2,
          role: "Pauses from the audio's loudness, pace, length, filler words, hedges and 'I' versus 'we', each rated against common coaching targets.",
        },
        {
          id: "llm",
          label: "AI interviewer",
          tech: "WebLLM · WebGPU",
          layer: 2,
          role: "Qwen 2.5 1.5B or Llama 3.2 3B checks the answer against a rubric (Situation, Task, Action, Result for behavioural questions), quoting the transcript, and writes one follow-up question.",
        },
        {
          id: "report",
          label: "Report and progress",
          tech: "React · localStorage",
          layer: 3,
          role: "Replay, highlighted transcript, interviewer's notes and eye-contact strip. Only text results are saved, in the browser.",
        },
      ],
      edges: [
        { from: "capture", to: "whisper", label: "16 kHz audio" },
        { from: "capture", to: "face", label: "Video frames" },
        { from: "capture", to: "delivery", label: "Loudness and pauses" },
        { from: "whisper", to: "delivery", label: "Transcript" },
        { from: "whisper", to: "llm", label: "Transcript" },
        { from: "face", to: "report", label: "Eye contact" },
        { from: "delivery", to: "report", label: "Delivery feedback" },
        { from: "llm", to: "report", label: "Notes and follow-up" },
      ],
    },
    screenshots: [
      {
        src: "/projects/interview-mirror/opening.webp",
        alt: "Interview Mirror front page: the headline Rehearse it before the real one, beside a dressing-room mirror in a dark room with a few bulbs lit",
        caption: "The opening: a dressing-room mirror whose bulbs light up as you scroll",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/interview-mirror/listens.webp",
        alt: "The opening's second stage: the mirror shows an example transcript with filler words highlighted",
        caption: "The mirror shows each feature in turn, with labelled example content",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/interview-mirror/setup.webp",
        alt: "Interview Mirror setup screen: question sets, the number of questions, and AI interviewer options beside the bulb-lit mirror",
        caption: "Choosing a practice set and the AI interviewer",
        width: 1600,
        height: 1000,
      },
      {
        src: null,
        alt: "Placeholder for a report from a real practice session",
        caption: "Report from a real practice session (screenshot coming)",
        width: 1600,
        height: 1000,
      },
    ],
    repository: { url: "https://github.com/ChachraArnav/InterviewMirror" },
    demo: { url: "https://interview-mirror-six.vercel.app" },
  },
  {
    slug: "marketlens",
    title: "MarketLens",
    tagline:
      "Can a model warn you about a sharp five-day ETF drop? Tested honestly on a year it never saw, and checked against the exchange's own data.",
    context: "Lakehead data science course project, solo",
    categories: ["data-analytics", "artificial-intelligence"],
    domain: "Data science, machine learning, financial analytics",
    status: null,
    featured: true,
    preview: "market",
    technologies: [
      "Python",
      "Pandas",
      "Scikit-learn",
      "Streamlit",
      "Plotly",
      "pytest",
      "GitHub Actions",
      "Yahoo Finance",
    ],
    overview:
      "MarketLens studies 13 Canadian-listed ETFs from 2021 to 2026 and asks one question: using only what is known at today's close, can a model rank the days most likely to be followed by a drop of 3% or more over the next five trading days? Four models are trained on 2021 to 2024, compared on 2025, and the chosen one is scored once on 2026. A Streamlit dashboard presents the data, the checks and the results.",
    problem:
      "Most market-prediction projects shuffle the data, report accuracy and stop there. With fewer than one risky day in ten, a model that never predicts a drop is over 90% accurate and useless, and shuffled time series quietly leak the future into training. I wanted a result that would survive a fair test, and to know whether the data underneath it could be trusted.",
    approach: [
      {
        text: "Collected daily adjusted prices for 13 ETFs from Yahoo Finance and rejected any build with non-positive prices, duplicate dates or missing values.",
      },
      {
        text: "Cross-checked Yahoo against TMX Money, the Toronto Stock Exchange's data site, over 188 trading days, and reconciled every dividend adjustment with BlackRock's announced payouts.",
      },
      {
        text: "Built five features known at the close (1- and 5-day returns, 20-day volatility, price vs its 10-day average, volume change) and a label for the next five days.",
      },
      {
        text: "Split by date: train 2021 to 2024 with a 5-day purge gap, choose the model and threshold on 2025, test once on 2026.",
      },
      {
        text: "Compared a majority-class baseline, logistic regression, a random forest and a small neural network on average precision rather than accuracy.",
      },
      {
        text: "Added a model-free reference that ranks days by volatility alone, to see how much of the signal is just that.",
      },
    ],
    contributions: [
      {
        text: "Designed the research question, labels and the train / validation / test protocol.",
      },
      {
        text: "Built the Python package: data collection and validation, features, chronological splits, models, evaluation and the cross-check.",
      },
      {
        text: "Wrote 18 pytest tests, including one that shocks every price after a cutoff and asserts no earlier feature changes.",
      },
      {
        text: "Set up GitHub Actions to lint, test and rebuild the research, failing if the committed results don't reproduce.",
      },
      { text: "Designed and built the eight-page Streamlit dashboard." },
    ],
    challenges: [
      {
        text: "Leakage hides in time series. The last five training days have labels that look into the validation year, so they are purged, and scaling lives inside a pipeline fit on training data only.",
      },
      {
        text: "Yahoo's dividend-adjusted prices never equal the traded price. Instead of comparing prices directly, the check uses the ratio between the two sources, which stays constant between dividends and jumps by exactly the payout on each ex-date.",
      },
      {
        text: "The headline result looked good, so I tried to break it. Ranking days by volatility alone did about as well as the forest, which changed what the project could honestly claim.",
      },
      {
        text: "Every number had to reproduce. Row order changed the random forest's output, so rows are sorted by date and ticker before training, and CI checks the results on every push.",
      },
    ],
    evaluation: [
      {
        text: "On the untouched 2026 test (2,743 ETF-days), the random forest reached an average precision of 0.251 against 0.113 for random guessing, about 2.2×. At its 2025-chosen threshold it flagged 77% of the drops, and about one alert in five was correct.",
      },
      {
        text: "Ranking by 20-day volatility alone scored 0.265 on the same test. Most of what the models learn is that volatile ETFs fall 3% more often, and the forest's own feature importances agree.",
      },
      {
        text: "With a volatility-adjusted drop label, no model beat chance by much (0.067 vs 0.058). Once you account for volatility, short-term drops were close to unpredictable from these features.",
      },
      {
        text: "Data quality: 0 date mismatches with TMX, every close within half a cent once the dividend adjustment is undone, and 3 of 3 dividend adjustments matching BlackRock's announced amounts to the cent.",
      },
      {
        text: "Limitations: one test year, one market and 13 correlated ETFs; overlapping five-day labels; the volatility comparison was added after the test was seen. Historical analysis, not investment advice.",
      },
    ],
    architecture: {
      summary:
        "A reproducible batch pipeline run with one command (python -m marketlens all): prices are collected and validated, cross-checked against an independent source, turned into features and labels, evaluated under a fixed protocol, and presented in Streamlit. CI re-runs the whole thing on every push.",
      layers: ["Source", "Preparation", "Modelling", "Presentation"],
      nodes: [
        {
          id: "yahoo",
          label: "Market data",
          tech: "Yahoo Finance",
          layer: 0,
          role: "Daily adjusted prices for 13 ETFs from January 2021. Saved to disk so every result can be rebuilt without downloading again.",
        },
        {
          id: "tmx",
          label: "Reference data",
          tech: "TMX Money · BlackRock",
          layer: 0,
          role: "Three 90-day XEQT price histories from the Toronto Stock Exchange's data site, plus BlackRock's announced distributions, used only to verify the primary source.",
        },
        {
          id: "validate",
          label: "Validation and cross-check",
          tech: "Pandas",
          layer: 1,
          role: "Rejects non-positive prices, duplicates and missing values, then compares Yahoo with TMX day by day and reconciles each dividend adjustment with the announced payout.",
        },
        {
          id: "features",
          label: "Features and labels",
          tech: "Pandas · NumPy",
          layer: 1,
          role: "Five features computed from data up to each day, and a label for the next five days. A unit test proves no feature can see the future.",
        },
        {
          id: "models",
          label: "Model evaluation",
          tech: "Scikit-learn",
          layer: 2,
          role: "Chronological split with a purge gap; baseline, logistic regression, random forest and MLP compared on 2025 by average precision; the chosen model and threshold are frozen and scored once on 2026.",
        },
        {
          id: "ci",
          label: "Tests and CI",
          tech: "pytest · GitHub Actions",
          layer: 2,
          role: "18 tests plus a CI job that rebuilds the research from saved prices and fails if the committed results don't reproduce.",
        },
        {
          id: "dashboard",
          label: "Dashboard",
          tech: "Streamlit · Plotly",
          layer: 3,
          role: "Eight pages: market overview, data quality, ETF explorer, portfolio simulator, diversification, 2025 model research, the 2026 test and risk analysis.",
        },
      ],
      edges: [
        { from: "yahoo", to: "validate", label: "Raw daily prices" },
        { from: "tmx", to: "validate", label: "Independent prices and payouts" },
        { from: "validate", to: "features", label: "Validated prices" },
        { from: "features", to: "models", label: "Feature matrix and labels" },
        { from: "models", to: "dashboard", label: "Predictions and test results" },
        { from: "validate", to: "dashboard", label: "Quality report" },
        { from: "ci", to: "models", label: "Rebuilds and checks" },
      ],
    },
    screenshots: [
      {
        src: "/projects/marketlens/test.webp",
        alt: "2026 test page: average precision 0.251 versus 0.113 for random guessing, recall 77.1%, precision 20.7%, a precision-recall chart and the random forest's feature importances led by 20-day volatility",
        caption: "The 2026 test, scored once with choices frozen on 2025",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/marketlens/volatility.webp",
        alt: "Bar chart comparing average precision for random guessing, a volatility-only rule and the chosen model, for 2025 and 2026 under both risk definitions",
        caption: "How much of the signal is just volatility",
        width: 1600,
        height: 602,
      },
      {
        src: "/projects/marketlens/market-map.webp",
        alt: "3D market map: 13 ETFs as glowing points placed by trailing one-year volatility and return, joined by lines where their returns move together, with a replay slider",
        caption: "The 3D market map on the Overview page, with a month-by-month replay",
        width: 1326,
        height: 725,
      },
      {
        src: "/projects/marketlens/data-quality.webp",
        alt: "Data quality page: 188 trading days compared with TMX Money, 0 date mismatches, largest closing-price gap 0.5 cents and 3 of 3 distributions matched",
        caption: "Yahoo cross-checked against the Toronto Stock Exchange's data",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/marketlens/overview.webp",
        alt: "Market overview page with dataset summary, XEQT price chart and return, volatility and drawdown cards",
        caption: "Market overview",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/marketlens/risk.webp",
        alt: "Risk analysis page showing how often each ETF was followed by a five-day drop under both risk definitions",
        caption: "Downside-event frequency by ETF",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/marketlens/portfolio.webp",
        alt: "Portfolio simulator comparing a buy-and-hold ETF mix with a benchmark",
        caption: "Buy-and-hold portfolio simulator",
        width: 1600,
        height: 1000,
      },
    ],
    video: {
      src: "/projects/marketlens/demo.mp4",
      poster: "/projects/marketlens/demo-poster.webp",
      label:
        "Screen recording of the MarketLens dashboard: the market overview, the data quality cross-check, the 2026 test results with the volatility comparison, risk analysis and the portfolio simulator",
    },
    repository: { url: "https://github.com/chachraarnav/MarketLens" },
    demo: { url: "https://marketlens-hyksezdyps2gug9taneqfk.streamlit.app" },
  },
  {
    slug: "pocket-analyst",
    title: "Pocket Analyst",
    tagline:
      "Drop a spreadsheet and get the story: it cleans the data, charts what stands out and explains why a number moved, all inside your browser.",
    context: "Independent project",
    categories: ["data-analytics", "artificial-intelligence", "software-engineering"],
    domain: "In-browser analytics, SQL, on-device AI",
    status: null,
    featured: true,
    preview: "analyst",
    technologies: [
      "TypeScript",
      "React",
      "Vite",
      "DuckDB-WASM",
      "SQL",
      "ECharts",
      "WebLLM",
      "WebGPU",
      "three.js",
      "Vitest",
    ],
    overview:
      "A data analysis app that runs entirely in the browser. You drop in a CSV, JSON or Parquet file and DuckDB, compiled to WebAssembly, loads it inside the tab. Pocket Analyst profiles every column, fixes common data problems in one click, builds trend, breakdown, distribution and correlation charts with the SQL behind each, and explains why any point on a trend moved. A small language model running on the device answers plain-English questions by writing SQL. The file never leaves the computer.",
    problem:
      "Most tools that turn a spreadsheet into charts and answers upload the file to a server, which rules them out for anyone whose data is private. And most stop at the chart: they show that a number dropped, not what caused it. I wanted something that does the first hour of an analyst's work, explains itself with SQL, and proves it isn't sending your data anywhere.",
    approach: [
      {
        text: "DuckDB-WASM loads the file in the tab and profiles it with SUMMARIZE. Each column is classified as a number, date, category or text, and the native grain of the dates (day, month or year) decides how trends are drawn.",
      },
      {
        text: "Findings are plain SQL: the smoothest measure over time, the top categories plus Other, the distribution with outliers marked, and the strongest correlation as a scatter. Every chart shows the query that made it.",
      },
      {
        text: "Clicking a point on a trend splits the change from the period before by every category column. Totals split into each group's own change; averages use a shift-share split, so the parts always add up to the total change.",
      },
      {
        text: "A data check finds duplicate rows, blank cells, values spelled more than one way and numbers or dates stored as text. Each fix runs as SQL against a saved copy of the table, so any step can be undone.",
      },
      {
        text: "Plain-English questions go to Qwen2.5-Coder running on the GPU through WebLLM. It writes a query, a guard allows only a single read-only SELECT, and a failed query is retried once with the error.",
      },
    ],
    contributions: [
      { text: "Designed and built the whole app: the analysis engine, the interface and the scroll-driven 3D front page." },
      { text: "Wrote the change breakdown, including the shift-share split for averages, with tests that check the parts add up." },
      { text: "Added a second-file join that finds the shared column and reports how many rows match, and a one-file HTML report export with SVG charts." },
      { text: "Added a live privacy meter that counts every byte the page sends; downloads such as the model add requests but no bytes." },
    ],
    challenges: [
      {
        text: "An average can change because each group's values moved or because the mix of rows shifted. Splitting it naively gave parts that didn't add up, so the breakdown uses a shift-share split and is tested to sum exactly to the total.",
      },
      {
        text: "SQL written by a model can't be trusted to run as is. The guard allows one SELECT or WITH statement, blocks writes and file access, and wraps the result in a row limit.",
      },
      {
        text: "The front page's sample data was loaded into the same table as the visitor's file, so a quick drop could be overwritten. The sample is now precomputed by the same pipeline at build time, and a test fails if it drifts.",
      },
    ],
    evaluation: [
      {
        text: "29 Vitest tests run the real pipeline against DuckDB on public sample data: profiling, findings, the change breakdown, data fixes with undo, the join, the SQL guard and the report export.",
      },
      {
        text: "The language model's answers aren't covered by tests, because it needs a WebGPU graphics card. The rest of the app works without it.",
      },
    ],
    architecture: {
      summary:
        "Everything runs in the browser. The file goes into DuckDB-WASM; SQL builds the profile, findings, fixes and breakdowns; ECharts draws them; and the language model, in a Web Worker, turns questions into SQL that passes a read-only guard.",
      layers: ["Input", "Engine", "Analysis", "Output"],
      nodes: [
        { id: "file", label: "Your file", tech: "CSV, JSON, Parquet", layer: 0, role: "Read from disk straight into the tab; nothing is uploaded." },
        { id: "duckdb", label: "Database", tech: "DuckDB-WASM", layer: 1, role: "Loads the file and runs every query inside the browser." },
        { id: "llm", label: "Question to SQL", tech: "WebLLM, Qwen2.5-Coder", layer: 1, role: "Writes SQL for plain-English questions on the GPU, in a Web Worker." },
        { id: "findings", label: "Findings", tech: "SQL", layer: 2, role: "Profiles columns and builds trends, breakdowns, distributions and correlations." },
        { id: "clean", label: "Data fixes", tech: "SQL", layer: 2, role: "Finds and fixes duplicates, spelling variants, blanks and numbers or dates stored as text, with undo." },
        { id: "why", label: "Change breakdown", tech: "SQL, shift-share", layer: 2, role: "Splits a change between two periods into exact parts per group." },
        { id: "report", label: "Report", tech: "React, ECharts", layer: 3, role: "Shows the charts with their SQL, and saves everything as one HTML file." },
      ],
      edges: [
        { from: "file", to: "duckdb", label: "File bytes" },
        { from: "duckdb", to: "findings", label: "Tables" },
        { from: "duckdb", to: "clean", label: "Tables" },
        { from: "duckdb", to: "why", label: "Tables" },
        { from: "llm", to: "duckdb", label: "Guarded SQL" },
        { from: "findings", to: "report", label: "Charts and SQL" },
        { from: "clean", to: "report", label: "Issues and fixes" },
        { from: "why", to: "report", label: "Parts of a change" },
      ],
    },
    screenshots: [
      {
        src: "/projects/pocket-analyst/opening.webp",
        alt: "Pocket Analyst front page: the headline Drop a spreadsheet, get the story, beside a 3D field of spreadsheet tiles",
        caption: "The front page opens with a scroll-driven 3D scene",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/pocket-analyst/report.webp",
        alt: "Report for the Seattle weather sample: rows, columns and date range, a clean data check, a question box and the first trend chart",
        caption: "The report for a public sample file",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/pocket-analyst/why.webp",
        alt: "A monthly trend with one month selected and bars showing how much each kind of weather contributed to the change",
        caption: "Why a number moved, split exactly by group",
        width: 1600,
        height: 1176,
      },
      {
        src: "/projects/pocket-analyst/fix.webp",
        alt: "Four problems found in a made-up orders file, each with a Fix it button and the SQL behind it",
        caption: "Data problems found and fixed in one click (made-up sample file)",
        width: 1600,
        height: 993,
      },
      {
        src: "/projects/pocket-analyst/join.webp",
        alt: "A panel suggesting to join two files on their region column, with 100% of rows matching",
        caption: "Joining a second file on a shared column (made-up sample files)",
        width: 1600,
        height: 325,
      },
      {
        src: "/projects/pocket-analyst/meter.webp",
        alt: "The privacy meter open, reading 0 bytes sent and explaining how it counts",
        caption: "A live count of data sent from the tab",
        width: 1080,
        height: 510,
      },
    ],
    repository: { url: "https://github.com/ChachraArnav/PocketAnalyst" },
    demo: { url: "https://pocket-analyst-eight.vercel.app" },
  },
  {
    slug: "academic-decoder",
    title: "Academic Decoder",
    tagline:
      "Paste or upload your notes and get a summary, key terms and fill-in-the-blank questions built from your own sentences.",
    context: "Started in a Lakehead AI course, later rebuilt independently",
    categories: ["artificial-intelligence", "software-engineering"],
    domain: "Natural language processing, application development",
    status: null,
    featured: true,
    preview: "pipeline",
    technologies: [
      "Python",
      "spaCy",
      "Streamlit",
      "pypdf",
      "python-docx",
      "pytest",
      "GitHub Actions",
    ],
    overview:
      "A study tool that reads lecture notes, readings or slides (pasted, or uploaded as PDF, Word or text) and returns a short summary, the key terms and a practice quiz. It uses classic natural language processing with spaCy rather than a generative model, so every summary sentence and every question comes word-for-word from the student's own notes. It started as a terminal script and is now a tested web app.",
    problem:
      "Turning dense notes into self-test questions takes time, and generated study material can state things the notes never said. I wanted something that only ever quotes the notes, runs free with no API key, and keeps the notes private.",
    approach: [
      {
        text: "Repairs text copied from PDFs and slides first: rejoins words hyphenated across lines, merges wrapped lines, drops bullets and page numbers, and keeps headings separate.",
      },
      {
        text: "Summarizes by word frequency: words are reduced to their dictionary form, scored by how often they appear, and the highest-scoring sentences are kept in their original order.",
      },
      {
        text: "Builds questions by blanking out a key term in a sentence, using named entities and whole noun terms ('carbon dioxide', not 'dioxide') ranked by how central they are to the notes.",
      },
      {
        text: "Makes multiple-choice options from other terms of the same kind in the same notes, ordered by meaning similarity with spaCy's word vectors, and skips any option already visible in the question.",
      },
      {
        text: "Checks answers forgivingly: capitals, punctuation, a leading 'the' and plurals are ignored, and small typos are accepted only in longer answers.",
      },
    ],
    contributions: [
      { text: "Designed and built the whole application independently." },
      {
        text: "Rewrote the original NLTK and spaCy script as a tested Python package with a terminal version and a Streamlit web app.",
      },
      { text: "Text extraction for PDF, Word, Markdown and plain-text files." },
      { text: "Question generation, distractor selection and answer checking." },
      { text: "A pytest suite and GitHub Actions CI that lint and test every push." },
    ],
    challenges: [
      {
        text: "The first version blanked whatever word matched first, sometimes part of another word, and showed the answer's length in the blank. Questions now blank exact character ranges of whole terms behind a fixed-length blank.",
      },
      {
        text: "spaCy's small English model mislabeled terms (a verb tagged as a noun, 'Photosynthesis' tagged as an organisation). Switching to the medium model fixed most of it and added the word vectors used to choose wrong answers.",
      },
      {
        text: "Lines copied from PDFs are broken mid-sentence while headings have no full stop, so a simple rule either glued headings onto sentences or split sentences apart. The cleaner treats a line followed by a lower-case word as a continuation and a short unpunctuated line as a heading.",
      },
      {
        text: "The original crashed with a division by zero when the notes produced no questions. Empty and very short input is now handled and covered by tests.",
      },
    ],
    evaluation: [
      {
        text: "27 automated tests cover file reading (PDF, Word, text), cleaning, summarizing, question generation and answer checking, and run on every push through GitHub Actions.",
      },
      {
        text: "Tests check the guarantees that matter: every summary sentence appears verbatim in the notes, filling each blank with its answer gives back the original sentence, and every option comes from the notes with the answer listed once.",
      },
      {
        text: "Answer checking is tested both ways: it accepts 'chlorophyl' for 'Chlorophyll' and a missing 'the', and rejects 'plant' for 'planet'.",
      },
      {
        text: "Limitations: it selects sentences rather than understanding them, the general English model still mislabels some technical terms, scanned PDFs need OCR first, and I haven't measured how much the quizzes help people learn.",
      },
    ],
    architecture: {
      summary:
        "A single-pass pipeline: notes in, cleaned text, one spaCy analysis shared by the summarizer and the question builder, then a Streamlit app or the terminal shows the results.",
      layers: ["Input", "Processing", "Analysis", "Output"],
      nodes: [
        {
          id: "notes",
          label: "Study notes",
          tech: "PDF · Word · text",
          layer: 0,
          role: "Notes the student pastes or uploads. They are processed in memory and are not stored or sent to any external service.",
        },
        {
          id: "clean",
          label: "Extraction and cleaning",
          tech: "pypdf · python-docx",
          layer: 1,
          role: "Pulls the text out of the file and repairs it: hyphenated words rejoined, wrapped lines merged, bullets and page numbers removed, headings kept on their own line.",
        },
        {
          id: "spacy",
          label: "Language analysis",
          tech: "spaCy en_core_web_md",
          layer: 1,
          role: "One pass that splits sentences and tags every word with its dictionary form, part of speech and named-entity type, plus word vectors. Both the summary and the quiz reuse it.",
        },
        {
          id: "summary",
          label: "Summary and key terms",
          tech: "Word frequency",
          layer: 2,
          role: "Scores each sentence by how often its words appear in the notes and keeps the top sentences in order. Key terms are the most frequent nouns and noun phrases.",
        },
        {
          id: "quiz",
          label: "Question builder",
          tech: "Entities · word vectors",
          layer: 2,
          role: "Blanks out the most important term in a sentence, picks wrong answers of the same kind from the same notes by meaning similarity, and checks typed answers with typo tolerance.",
        },
        {
          id: "app",
          label: "Web app and report",
          tech: "Streamlit · Markdown",
          layer: 3,
          role: "Shows the summary, key terms, highlighted notes and an interactive quiz, and exports a Markdown study report. A terminal version runs the same pipeline.",
        },
      ],
      edges: [
        { from: "notes", to: "clean", label: "Uploaded or pasted notes" },
        { from: "clean", to: "spacy", label: "Clean text" },
        { from: "spacy", to: "summary", label: "Sentences and word scores" },
        { from: "spacy", to: "quiz", label: "Entities, terms and vectors" },
        { from: "summary", to: "app", label: "Summary and key terms" },
        { from: "quiz", to: "app", label: "Questions and options" },
      ],
    },
    screenshots: [
      {
        src: "/projects/academic-decoder/summary.webp",
        alt: "Summary tab for computer networking notes: 223 words, 15 sentences, 5 in the summary and 6 questions, with five summary sentences about TCP and UDP and a list of key terms",
        caption: "Summary and key terms, quoted from the notes",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/academic-decoder/quiz.webp",
        alt: "Quiz tab after checking answers: multiple-choice fill-in-the-blank questions about TCP and UDP, with correct answers in green and a missed one showing the right answer and its source sentence",
        caption: "Fill-in-the-blank quiz with feedback",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/academic-decoder/notes.webp",
        alt: "The full notes with the summary sentences highlighted in yellow and a small score next to every sentence",
        caption: "Which sentences made the summary, and why",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/academic-decoder/how.webp",
        alt: "How it works tab explaining the word-frequency summary and the question builder, with a privacy note and the tool's limitations",
        caption: "Method, privacy and limits, explained in the app",
        width: 1600,
        height: 1000,
      },
    ],
    video: {
      src: "/projects/academic-decoder/demo.mp4",
      poster: "/projects/academic-decoder/demo-poster.webp",
      label:
        "Screen recording of Academic Decoder: loading sample networking notes, the summary and key terms, the highlighted notes, and answering and checking the quiz",
    },
    repository: { url: "https://github.com/ChachraArnav/TheAcademicDecoder" },
    demo: { url: "https://theacademicdecoder-meicur4a8wyrmtjn6auat5.streamlit.app" },
  },
  {
    slug: "nutritrack",
    title: "NutriTrack",
    tagline: "Meal, macronutrient, hydration and wellness tracking in the browser.",
    context: "Web application project",
    categories: ["software-engineering"],
    domain: "Web application development",
    status: null,
    featured: false,
    preview: "tracker",
    technologies: ["JavaScript", "HTML", "CSS", "REST APIs"],
    overview:
      "A nutrition and wellness tracking web application for logging meals, tracking macronutrients and hydration, and keeping an eye on general wellness habits.",
    problem:
      "Tracking nutrition is only useful if logging a meal is quick and the totals are easy to read. That means pulling nutrition data from an API rather than typing it in by hand.",
    approach: [
      { text: "Built with plain JavaScript, HTML and CSS, no framework." },
      { text: "Integrates REST APIs for nutrition data." },
      { text: "Tracks meals, macronutrients, hydration and wellness metrics." },
    ],
    contributions: [
      { text: "Front-end implementation in JavaScript, HTML and CSS." },
      { text: "REST API integration." },
      { text: "Confirm whether this was solo or team work and update.", pending: true },
    ],
    challenges: [
      {
        text: "Working without a framework means managing UI state and DOM updates by hand as entries are added.",
      },
      { text: "Add specific challenges.", pending: true },
    ],
    evaluation: [{ text: "Add how the app was tested.", pending: true }],
    architecture: {
      summary:
        "A client-side web app that calls external REST APIs for nutrition data and renders daily totals.",
      layers: ["Interface", "Logic", "External"],
      nodes: [
        {
          id: "ui",
          label: "Tracking interface",
          tech: "HTML · CSS",
          layer: 0,
          role: "Forms and views for logging meals, water and wellness entries, and for reading daily totals.",
        },
        {
          id: "logic",
          label: "App logic",
          tech: "JavaScript",
          layer: 1,
          role: "Keeps the day's entries, totals macronutrients and hydration, and updates the interface when something is logged.",
        },
        {
          id: "nutrition-api",
          label: "Nutrition data",
          tech: "REST API",
          layer: 2,
          role: "Provides nutrition information for foods so users don't have to enter macronutrients manually.",
        },
      ],
      edges: [
        { from: "ui", to: "logic", label: "User entries" },
        { from: "logic", to: "nutrition-api", label: "Food lookup requests" },
      ],
    },
    screenshots: [{ src: null, alt: "NutriTrack daily view", caption: "Daily tracking view" }],
    repository: { url: null, unavailableReason: "Repository link not added yet" },
    demo: { url: null, unavailableReason: "No public demo yet" },
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getCategoryLabel(id: ProjectCategory): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}

export const statusLabels: Record<Exclude<Project["status"], null>, string> = {
  complete: "Complete",
  "in-progress": "In development",
  academic: "Academic project",
};
