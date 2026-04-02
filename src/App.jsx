import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

function formatTime(value) {
  if (!value) return "-";
  return value.replace("T", " ").replace("Z", " UTC");
}

function formatPercent(value) {
  if (typeof value !== "number") return "-";
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value.toFixed(2)}%`;
}

function formatCurrency(value) {
  if (typeof value !== "number") return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function providerLabel(value) {
  const normalized = String(value || "").toLowerCase();
  if (normalized.includes("groq")) return "Groq";
  if (normalized.includes("gemini")) return "Gemini";
  if (normalized.includes("fallback")) return "Fallback rules";
  if (normalized.includes("manual")) return "Manual trigger";
  return value || "-";
}

function actionTone(action) {
  const normalized = String(action || "").toUpperCase();
  if (normalized === "BUY") {
    return "from-emerald-400 to-lime-300 text-slate-950";
  }
  if (normalized === "SELL") {
    return "from-rose-400 to-orange-300 text-slate-950";
  }
  return "from-sky-400 to-indigo-300 text-slate-950";
}

function statusPill(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "paper_executed") {
    return "border-emerald-400/30 bg-emerald-400/10 text-emerald-200";
  }
  if (normalized === "skipped") {
    return "border-sky-400/30 bg-sky-400/10 text-sky-200";
  }
  if (normalized === "live_attempted") {
    return "border-violet-400/30 bg-violet-400/10 text-violet-200";
  }
  return "border-white/10 bg-white/5 text-slate-300";
}

async function fetchHistory() {
  const candidates = ["/api/history", "/demo_history.json"];

  for (const url of candidates) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) continue;
      const data = await response.json();
      if (Array.isArray(data)) {
        return data;
      }
    } catch {
      continue;
    }
  }

  return [];
}

export default function App() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [interactive, setInteractive] = useState(false);
  const [activeNav, setActiveNav] = useState("home");

  const latest = rows[0] || {};
  const decision = latest.decision || {};
  const signal = latest.signal || {};
  const result = latest.result || {};
  const provider = providerLabel(decision.source || signal.source);
  const currentMode = interactive ? "Live mode" : "Replay mode";
  const currentModeTone = interactive
    ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-200"
    : "border-sky-400/25 bg-sky-400/10 text-sky-200";

  const navItems = [
    { id: "home", label: "Home" },
    { id: "dashboard", label: "Dashboard" },
    { id: "market", label: "Market" },
    { id: "history", label: "History" },
  ];

  async function loadHistory() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchHistory();
      setRows(data);
    } finally {
      setLoading(false);
    }
  }

  async function detectInteractiveMode() {
    try {
      const response = await fetch("/api/run", { method: "OPTIONS" });
      setInteractive(response.ok);
    } catch {
      setInteractive(false);
    }
  }

  async function runDecision() {
    if (!interactive || running) return;
    setRunning(true);
    setError("");

    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Run failed (${response.status})`);
      }

      await loadHistory();
    } catch (err) {
      setError(err.message || "Run failed");
    } finally {
      setRunning(false);
    }
  }

  useEffect(() => {
    loadHistory();
    detectInteractiveMode();
  }, []);

  const summaryCards = useMemo(
    () => [
      {
        label: "Latest Action",
        value: decision.action || "-",
        sub: decision.source || "No decision source yet",
      },
      {
        label: "Confidence",
        value:
          typeof decision.confidence === "number"
            ? `${Math.round(decision.confidence * 100)}%`
            : "-",
        sub: latest.timestamp_utc
          ? formatTime(latest.timestamp_utc)
          : "No run yet",
      },
      {
        label: "Execution",
        value: result.status || "-",
        sub: result.action || "Waiting for a cycle",
      },
      {
        label: "History Rows",
        value: String(rows.length),
        sub: interactive ? "Interactive mode" : "Static demo mode",
      },
    ],
    [
      decision.action,
      decision.confidence,
      decision.source,
      interactive,
      latest.timestamp_utc,
      result.action,
      result.status,
      rows.length,
    ],
  );

  const operationalCards = useMemo(
    () => [
      {
        label: "Execution policy",
        value: interactive ? "Manual trigger only" : "Read-only replay",
        sub: interactive
          ? "A decision runs only when the button is pressed."
          : "Static hosting keeps the demo available with no live API calls.",
      },
      {
        label: "AI provider",
        value: provider,
        sub: decision.source
          ? `Decision source: ${decision.source}`
          : "Falls back to rules when the model is unavailable.",
      },
      {
        label: "Risk guard",
        value: result.status || "Idle",
        sub: result.reason || "No execution has been rejected or approved yet.",
      },
      {
        label: "Audit trail",
        value: rows.length ? `${rows.length} entries` : "Empty",
        sub: latest.timestamp_utc
          ? `Latest artifact from ${formatTime(latest.timestamp_utc)}`
          : "Artifacts will appear here after the first run.",
      },
    ],
    [
      decision.source,
      interactive,
      latest.timestamp_utc,
      provider,
      result.reason,
      result.status,
      rows.length,
    ],
  );

  const systemChecks = useMemo(
    () => [
      {
        label: "Signal source",
        value: signal.source || "-",
        detail: signal.symbol || "Awaiting ticker data",
      },
      {
        label: "Price snapshot",
        value: formatCurrency(signal.price),
        detail:
          typeof signal.change_1h_pct === "number"
            ? `1h ${formatPercent(signal.change_1h_pct)}`
            : "No short-term change data",
      },
      {
        label: "Volatility",
        value:
          typeof signal.volatility === "number"
            ? signal.volatility.toFixed(2)
            : "-",
        detail: "Used by the risk gate before execution.",
      },
      {
        label: "Decision confidence",
        value:
          typeof decision.confidence === "number"
            ? `${Math.round(decision.confidence * 100)}%`
            : "-",
        detail: decision.reasoning || "No decision reasoning yet.",
      },
    ],
    [
      decision.confidence,
      decision.reasoning,
      signal.change_1h_pct,
      signal.price,
      signal.source,
      signal.symbol,
      signal.volatility,
    ],
  );

  const marketSummary = useMemo(() => {
    const prices = rows
      .map((row) => row?.signal?.price)
      .filter((value) => typeof value === "number");

    const oneHourChanges = rows
      .map((row) => row?.signal?.change_1h_pct)
      .filter((value) => typeof value === "number");

    const volatilityValues = rows
      .map((row) => row?.signal?.volatility)
      .filter((value) => typeof value === "number");

    const actions = rows.map((row) =>
      String(row?.decision?.action || "HOLD").toUpperCase(),
    );
    const buyCount = actions.filter((action) => action === "BUY").length;
    const sellCount = actions.filter((action) => action === "SELL").length;
    const holdCount = actions.filter((action) => action === "HOLD").length;

    const avg = (list) =>
      list.length
        ? list.reduce((sum, value) => sum + value, 0) / list.length
        : null;

    return {
      latestPrice: prices.length ? prices[0] : null,
      highPrice: prices.length ? Math.max(...prices) : null,
      lowPrice: prices.length ? Math.min(...prices) : null,
      avgOneHourChange: avg(oneHourChanges),
      avgVolatility: avg(volatilityValues),
      buyCount,
      sellCount,
      holdCount,
    };
  }, [rows]);

  const marketRows = useMemo(
    () =>
      rows.slice(0, 8).map((row) => ({
        timestamp: row?.timestamp_utc || row?.signal?.timestamp || "",
        symbol: row?.signal?.symbol || row?.decision?.symbol || "-",
        price: row?.signal?.price,
        change1h: row?.signal?.change_1h_pct,
        volatility: row?.signal?.volatility,
      })),
    [rows],
  );

  return (
    <div className="relative min-h-full overflow-hidden bg-ink-950 text-slate-50 lg:h-screen">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(122,168,255,0.18),transparent_28%),radial-gradient(circle_at_85%_15%,rgba(124,247,196,0.12),transparent_24%),linear-gradient(180deg,rgba(5,8,22,0.12),rgba(5,8,22,0.8))]" />
        <motion.div
          className="absolute left-[-10rem] top-[-8rem] h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl"
          animate={{ x: [0, 16, 0], y: [0, 12, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-[-8rem] top-24 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl"
          animate={{ x: [0, -14, 0], y: [0, 14, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px] opacity-[0.05]" />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:h-full lg:px-8 lg:py-8">
        <motion.nav
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="sticky top-4 z-30 mb-6 rounded-2xl border border-white/10 bg-slate-950/70 p-2 shadow-glass backdrop-blur-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
              PrismVault Sentinel
            </span>
            {navItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-gradient-to-r from-mint-400 to-sky-400 text-slate-950"
                      : "border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                  }`}>
                  {item.label}
                </button>
              );
            })}
            <div className="ml-auto flex items-center gap-2">
              <span
                className={`rounded-xl border px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${currentModeTone}`}>
                {currentMode}
              </span>
            </div>
          </div>
        </motion.nav>
        <main className="mt-2 flex-1 overflow-y-auto pb-3 lg:pr-1">
          <AnimatePresence mode="wait">
            {activeNav === "home" ? (
              <motion.section
                key="home"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
                <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 shadow-glass backdrop-blur-2xl sm:p-8">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                    Welcome
                  </p>
                  <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                    PrismVault Trading Suite
                  </h1>
                  <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                    Manage AI-assisted trade decisions, track market movement,
                    and review execution history from a single application.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={runDecision}
                      disabled={!interactive || running}
                      className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-mint-400 to-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-glass transition hover:translate-y-[-1px] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50">
                      {running
                        ? "Running decision..."
                        : interactive
                          ? "Run decision"
                          : "Replay mode"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveNav("dashboard")}
                      className="inline-flex items-center justify-center rounded-full border border-white/12 bg-white/5 px-5 py-3 text-sm font-semibold text-white/90 transition hover:border-white/20 hover:bg-white/10">
                      Open dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveNav("market")}
                      className="inline-flex items-center justify-center rounded-full border border-white/12 bg-white/5 px-5 py-3 text-sm font-semibold text-white/90 transition hover:border-white/20 hover:bg-white/10">
                      View market data
                    </button>
                  </div>

                  {error ? (
                    <div className="mt-5 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                      {error}
                    </div>
                  ) : null}

                  <div className="mt-8 grid gap-3 sm:grid-cols-3">
                    {[
                      "Manual trade execution",
                      "Risk-aware decisioning",
                      "Persistent run history",
                    ].map((item) => (
                      <div
                        key={item}
                        className="rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-sm text-slate-200">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 shadow-glass backdrop-blur-2xl sm:p-7">
                  <div className="grid gap-4">
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Current mode
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {currentMode}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Latest symbol
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {signal.symbol || "-"}
                      </p>
                      <p className="mt-1 text-sm text-slate-300">
                        {formatCurrency(signal.price)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Latest run
                      </p>
                      <p className="mt-2 text-base font-semibold text-white">
                        {latest.timestamp_utc
                          ? formatTime(latest.timestamp_utc)
                          : "No runs yet"}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.section>
            ) : null}

            {activeNav === "dashboard" ? (
              <motion.section
                key="dashboard"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="space-y-6">
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {summaryCards.map((card, index) => (
                    <motion.article
                      key={card.label}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.06 }}
                      whileHover={{ y: -3 }}
                      className="rounded-[24px] border border-white/10 bg-white/6 p-5 shadow-glass backdrop-blur-2xl">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        {card.label}
                      </p>
                      <p className="mt-4 text-2xl font-semibold tracking-tight text-white">
                        {card.value}
                      </p>
                      <p className="mt-2 text-sm text-slate-300">{card.sub}</p>
                    </motion.article>
                  ))}
                </section>

                <section className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
                  <motion.article
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="rounded-[28px] border border-white/10 bg-white/6 p-6 shadow-glass backdrop-blur-2xl">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                          Controls and safeguards
                        </p>
                        <h2 className="mt-2 text-xl font-semibold text-white">
                          Runtime status
                        </h2>
                      </div>
                      <span className="rounded-full border border-white/10 bg-slate-950/45 px-3 py-1.5 text-xs font-medium text-slate-300">
                        Active
                      </span>
                    </div>

                    <div className="mt-5 space-y-3">
                      {operationalCards.map((card) => (
                        <div
                          key={card.label}
                          className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                            {card.label}
                          </p>
                          <p className="mt-2 text-base font-semibold text-white">
                            {card.value}
                          </p>
                          <p className="mt-2 text-sm leading-6 text-slate-300">
                            {card.sub}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.article>

                  <section className="rounded-[28px] border border-white/10 bg-white/6 p-5 shadow-glass backdrop-blur-2xl sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                          System overview
                        </p>
                        <h2 className="mt-2 text-xl font-semibold text-white">
                          Signal and decision state
                        </h2>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium ${statusPill(result.status)}`}>
                        {loading ? "Loading" : result.status || "Idle"}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {systemChecks.map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                            {item.label}
                          </p>
                          <p className="mt-2 text-2xl font-semibold text-white">
                            {item.value}
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-300">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </section>
              </motion.section>
            ) : null}

            {activeNav === "market" ? (
              <motion.section
                key="market"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="rounded-[28px] border border-white/10 bg-white/6 p-5 shadow-glass backdrop-blur-2xl sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                      Market data
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-white">
                      Price and volatility
                    </h2>
                  </div>
                  <span className="rounded-full border border-white/10 bg-slate-950/45 px-3 py-1.5 text-xs font-medium text-slate-300">
                    {signal.symbol || "BTCUSD"}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Last price
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {formatCurrency(marketSummary.latestPrice)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Session high
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {formatCurrency(marketSummary.highPrice)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Session low
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {formatCurrency(marketSummary.lowPrice)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Avg volatility
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {typeof marketSummary.avgVolatility === "number"
                          ? marketSummary.avgVolatility.toFixed(2)
                          : "-"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 sm:col-span-2">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Action distribution
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 text-sm">
                        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-emerald-200">
                          BUY {marketSummary.buyCount}
                        </span>
                        <span className="rounded-full border border-rose-400/30 bg-rose-400/10 px-3 py-1 text-rose-200">
                          SELL {marketSummary.sellCount}
                        </span>
                        <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-sky-200">
                          HOLD {marketSummary.holdCount}
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
                          Avg 1h {formatPercent(marketSummary.avgOneHourChange)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40">
                    <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr_1fr] gap-2 border-b border-white/10 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                      <span>Time</span>
                      <span>Symbol</span>
                      <span>Price</span>
                      <span>1h</span>
                      <span>Vol</span>
                    </div>
                    <div className="max-h-[320px] overflow-y-auto">
                      {marketRows.length ? (
                        marketRows.map((row) => (
                          <div
                            key={`${row.timestamp}-${row.symbol}`}
                            className="grid grid-cols-[1.4fr_1fr_1fr_1fr_1fr] gap-2 border-b border-white/5 px-4 py-3 text-sm text-slate-200">
                            <span className="truncate text-slate-300">
                              {formatTime(row.timestamp)}
                            </span>
                            <span>{row.symbol}</span>
                            <span>{formatCurrency(row.price)}</span>
                            <span
                              className={
                                typeof row.change1h === "number" &&
                                row.change1h < 0
                                  ? "text-rose-300"
                                  : "text-emerald-300"
                              }>
                              {formatPercent(row.change1h)}
                            </span>
                            <span>
                              {typeof row.volatility === "number"
                                ? row.volatility.toFixed(2)
                                : "-"}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-10 text-center text-sm text-slate-400">
                          Market snapshots will appear after data is loaded.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.section>
            ) : null}

            {activeNav === "history" ? (
              <motion.section
                key="history"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="rounded-[28px] border border-white/10 bg-white/6 p-5 shadow-glass backdrop-blur-2xl sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                      Decision feed
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-white">
                      Recent runs and artifacts
                    </h2>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium ${statusPill(result.status)}`}>
                    {loading ? "Loading" : result.status || "Idle"}
                  </span>
                </div>

                <div className="mt-4 max-h-[720px] space-y-3 overflow-y-auto pr-1">
                  {rows.length ? (
                    rows.map((row, index) => {
                      const rowDecision = row.decision || {};
                      const rowSignal = row.signal || {};
                      const rowResult = row.result || {};

                      return (
                        <motion.article
                          key={`${row.timestamp_utc || index}-${rowDecision.action || "hold"}`}
                          layout
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.28 }}
                          whileHover={{ y: -2 }}
                          className="rounded-[22px] border border-white/10 bg-slate-950/45 p-4 transition">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${actionTone(rowDecision.action)}`}>
                                  {rowDecision.action || "-"}
                                </span>
                                <span
                                  className={`rounded-full border px-3 py-1 text-xs font-medium ${statusPill(rowResult.status)}`}>
                                  {rowResult.status || "unknown"}
                                </span>
                                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                                  {providerLabel(rowDecision.source)}
                                </span>
                              </div>

                              <p className="mt-3 text-lg font-semibold text-white">
                                {rowSignal.symbol || rowDecision.symbol || "-"}
                              </p>
                              <p className="mt-1 text-sm text-slate-400">
                                {formatTime(
                                  row.timestamp_utc ||
                                    rowSignal.timestamp ||
                                    "",
                                )}
                              </p>
                            </div>

                            <div className="grid shrink-0 gap-2 text-right">
                              <div>
                                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                                  Size
                                </p>
                                <p className="mt-1 text-lg font-semibold text-white">
                                  {rowDecision.size_usd != null
                                    ? `$${rowDecision.size_usd}`
                                    : "-"}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                                  Confidence
                                </p>
                                <p className="mt-1 text-lg font-semibold text-white">
                                  {typeof rowDecision.confidence === "number"
                                    ? `${Math.round(rowDecision.confidence * 100)}%`
                                    : "-"}
                                </p>
                              </div>
                            </div>
                          </div>

                          <p className="mt-4 text-sm leading-6 text-slate-300">
                            {rowDecision.reasoning || "No reasoning returned."}
                          </p>
                        </motion.article>
                      );
                    })
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="rounded-[22px] border border-dashed border-white/15 bg-slate-950/30 p-10 text-center text-slate-300">
                      No history yet. Use the manual trigger to generate the
                      first audit artifact.
                    </motion.div>
                  )}
                </div>
              </motion.section>
            ) : null}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
