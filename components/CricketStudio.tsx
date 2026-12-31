"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import {
  Activity,
  BarChart3,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DEMO_MATCHES, DEMO_VENUES, TEAMS, type MatchFormat } from "@/lib/cricketData";
import { computeWinProbability, predictToss, projectScore } from "@/lib/engines";

type TabId = "overview" | "toss" | "predictor" | "venues";

const emptySubscribe = () => () => {};

export default function CricketStudio() {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [tab, setTab] = useState<TabId>("overview");
  const [matchId, setMatchId] = useState(DEMO_MATCHES[0].id);

  // Toss engine state
  const [tossTeamA, setTossTeamA] = useState("India");
  const [tossTeamB, setTossTeamB] = useState("Australia");
  const [tossVenueId, setTossVenueId] = useState("wankhede");
  const [tossFormat, setTossFormat] = useState<MatchFormat>("T20");

  // Score & Win Prob simulator state
  const [simTarget, setSimTarget] = useState(185);
  const [simRuns, setSimRuns] = useState(124);
  const [simOvers, setSimOvers] = useState(14);
  const [simWickets, setSimWickets] = useState(3);
  const [simVenueId, setSimVenueId] = useState("wankhede");

  // Venue explorer state
  const [venueQuery, setVenueQuery] = useState("");
  const [pitchFilter, setPitchFilter] = useState("All");

  const activeMatch = useMemo(
    () => DEMO_MATCHES.find((m) => m.id === matchId) ?? DEMO_MATCHES[0],
    [matchId]
  );

  const matchVenue = useMemo(
    () => DEMO_VENUES.find((v) => v.id === activeMatch.venueId) ?? DEMO_VENUES[0],
    [activeMatch]
  );

  const tossVenue = useMemo(
    () => DEMO_VENUES.find((v) => v.id === tossVenueId) ?? DEMO_VENUES[0],
    [tossVenueId]
  );

  const simVenue = useMemo(
    () => DEMO_VENUES.find((v) => v.id === simVenueId) ?? DEMO_VENUES[0],
    [simVenueId]
  );

  const tossResult = useMemo(
    () => predictToss(tossTeamA, tossTeamB, tossVenue, tossFormat),
    [tossTeamA, tossTeamB, tossVenue, tossFormat]
  );

  const scoreResult = useMemo(
    () => projectScore(simRuns, simOvers, simWickets, 20, simVenue),
    [simRuns, simOvers, simWickets, simVenue]
  );

  const winResult = useMemo(
    () => computeWinProbability(simTarget, simRuns, simOvers, simWickets, 20),
    [simTarget, simRuns, simOvers, simWickets]
  );

  const filteredVenues = useMemo(() => {
    const q = venueQuery.trim().toLowerCase();
    return DEMO_VENUES.filter((v) => {
      if (pitchFilter !== "All" && v.pitchType !== pitchFilter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.country.toLowerCase().includes(q)
      );
    });
  }, [venueQuery, pitchFilter]);

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Match Center", icon: <Activity className="w-4 h-4" /> },
    { id: "toss", label: "Toss Engine", icon: <Compass className="w-4 h-4" /> },
    { id: "predictor", label: "Win & Score Sim", icon: <Target className="w-4 h-4" /> },
    { id: "venues", label: "Venue Explorer", icon: <MapPin className="w-4 h-4" /> },
  ];

  const liveChaseProb = useMemo(
    () =>
      computeWinProbability(
        activeMatch.target,
        activeMatch.currentScore,
        activeMatch.currentOver,
        activeMatch.wickets,
        activeMatch.oversLimit
      ),
    [activeMatch]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-pitch)] bg-[#07110d]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--accent-emerald-soft)] border border-[var(--accent-emerald)]/40 flex items-center justify-center text-[var(--accent-emerald)]">
              <Trophy className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight leading-tight">
                Cricket Oracle AI
              </h1>
              <p className="text-[11px] font-mono text-[var(--ink-muted)]">
                Match Analytics · Toss Heuristics · Win Probability
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border border-[var(--accent-amber)]/30">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Demo Telemetry · No API Key Needed
          </span>
        </div>

        <nav
          aria-label="Analytics sections"
          className="max-w-7xl mx-auto px-4 sm:px-6 pb-2.5 flex flex-wrap gap-1.5"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                tab === t.id
                  ? "bg-[var(--accent-emerald)] text-[#05120c]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)] bg-[var(--bg-elevated)] border border-[var(--border-pitch)]"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 space-y-6">
        {tab === "overview" && (
          <div className="space-y-6">
            {/* Match Selector */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-3" aria-label="Demo fixtures">
              {DEMO_MATCHES.map((m) => {
                const selected = m.id === matchId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMatchId(m.id)}
                    className={`pitch-card p-4 text-left transition-colors ${
                      selected
                        ? "border-[var(--accent-emerald)] ring-1 ring-[var(--accent-emerald)]/40"
                        : "hover:border-[var(--accent-emerald)]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]">
                        {m.competition}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--ink-muted)]">{m.format}</span>
                    </div>
                    <p className="font-semibold text-sm">{m.teamA} vs {m.teamB}</p>
                    <div className="mt-2 flex items-center justify-between text-xs font-mono text-[var(--ink-muted)]">
                      <span>{m.teamAScore}</span>
                      <span className="text-[var(--ink-primary)] font-semibold">{m.teamBScore}</span>
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Scoreboard Hero */}
            <section className="pitch-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]">
                      {activeMatch.statusLabel}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {matchVenue.name}, {matchVenue.city}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {activeMatch.title}
                  </h2>
                  <p className="text-sm text-[var(--ink-muted)] max-w-2xl">{activeMatch.note}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full sm:w-auto">
                  <StatTile label="Need" value={`${liveChaseProb.runsNeeded} off ${liveChaseProb.ballsLeft}b`} />
                  <StatTile label="Req RR" value={`${liveChaseProb.requiredRR}`} accent="amber" />
                  <StatTile label={`${activeMatch.teamB} Win`} value={`${liveChaseProb.chasingPct}%`} accent="emerald" />
                  <StatTile label="Pressure" value={liveChaseProb.pressureLabel} />
                </div>
              </div>

              {/* Dual Progress Bar */}
              <div className="mt-5 space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[var(--accent-emerald)] font-semibold">
                    {activeMatch.teamB} {liveChaseProb.chasingPct}%
                  </span>
                  <span className="text-[var(--accent-amber)] font-semibold">
                    {activeMatch.teamA} {liveChaseProb.defendingPct}%
                  </span>
                </div>
                <div className="h-3 rounded-full overflow-hidden flex bg-[#1b3129]">
                  <div
                    className="h-full bg-[var(--accent-emerald)] transition-all"
                    style={{ width: `${liveChaseProb.chasingPct}%` }}
                  />
                  <div
                    className="h-full bg-[var(--accent-amber)] transition-all"
                    style={{ width: `${liveChaseProb.defendingPct}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Charts Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="pitch-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold inline-flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[var(--accent-emerald)]" />
                    Worm Graph (Cumulative Runs)
                  </h3>
                  <span className="text-[11px] font-mono text-[var(--ink-muted)]">Demo Overs</span>
                </div>
                <div className="h-64 w-full">
                  {mounted && (
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <LineChart data={activeMatch.timeline}>
                      <CartesianGrid stroke="#1e3f32" strokeDasharray="3 3" />
                      <XAxis dataKey="over" stroke="#93b0a3" fontSize={12} />
                      <YAxis stroke="#93b0a3" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0d1d17", border: "1px solid #1e3f32", borderRadius: 8 }}
                      />
                      <Line type="monotone" dataKey="teamATotal" name={activeMatch.teamA} stroke="#f59e0b" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="teamBTotal" name={activeMatch.teamB} stroke="#10b981" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="pitch-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold inline-flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[var(--accent-amber)]" />
                    Manhattan Chart (Runs per Over)
                  </h3>
                  <span className="text-[11px] font-mono text-[var(--ink-muted)]">Over-by-Over</span>
                </div>
                <div className="h-64 w-full">
                  {mounted && (
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart data={activeMatch.timeline}>
                      <CartesianGrid stroke="#1e3f32" strokeDasharray="3 3" />
                      <XAxis dataKey="over" stroke="#93b0a3" fontSize={12} />
                      <YAxis stroke="#93b0a3" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0d1d17", border: "1px solid #1e3f32", borderRadius: 8 }}
                      />
                      <Bar dataKey="teamARuns" name={activeMatch.teamA} fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="teamBRuns" name={activeMatch.teamB} fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  )}
                </div>
              </div>
            </section>

            {/* Win Prob Curve */}
            <section className="pitch-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  Defending Team Win Probability Curve ({activeMatch.teamA} %)
                </h3>
                <span className="text-[11px] font-mono text-[var(--ink-muted)]">Logistic Formula</span>
              </div>
              <div className="h-52 w-full">
                {mounted && (
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <AreaChart data={activeMatch.timeline}>
                    <CartesianGrid stroke="#1e3f32" strokeDasharray="3 3" />
                    <XAxis dataKey="over" stroke="#93b0a3" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="#93b0a3" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0d1d17", border: "1px solid #1e3f32", borderRadius: 8 }}
                    />
                    <Area type="monotone" dataKey="winProbA" name={`${activeMatch.teamA} %`} stroke="#10b981" fill="#10b981" fillOpacity={0.22} />
                  </AreaChart>
                </ResponsiveContainer>
                )}
              </div>
            </section>
          </div>
        )}

        {tab === "toss" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="pitch-card p-5 lg:col-span-5 space-y-4">
              <h2 className="text-lg font-bold">Toss Decision Engine</h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Transparent client-side heuristic weighting pitch type, dew factor, and illustrative historical win splits.
              </p>

              <div className="space-y-3">
                <label className="block space-y-1 text-xs">
                  <span className="text-[var(--ink-muted)] font-medium">Team A</span>
                  <select
                    value={tossTeamA}
                    onChange={(e) => setTossTeamA(e.target.value)}
                    className="w-full rounded-lg px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-pitch)] text-sm"
                  >
                    {TEAMS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>

                <label className="block space-y-1 text-xs">
                  <span className="text-[var(--ink-muted)] font-medium">Team B</span>
                  <select
                    value={tossTeamB}
                    onChange={(e) => setTossTeamB(e.target.value)}
                    className="w-full rounded-lg px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-pitch)] text-sm"
                  >
                    {TEAMS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>

                <label className="block space-y-1 text-xs">
                  <span className="text-[var(--ink-muted)] font-medium">Venue</span>
                  <select
                    value={tossVenueId}
                    onChange={(e) => setTossVenueId(e.target.value)}
                    className="w-full rounded-lg px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-pitch)] text-sm"
                  >
                    {DEMO_VENUES.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.city})</option>)}
                  </select>
                </label>

                <div className="flex gap-2">
                  {(["T20", "ODI", "WPL"] as MatchFormat[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setTossFormat(f)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                        tossFormat === f
                          ? "bg-[var(--accent-emerald)] text-[#05120c] border-[var(--accent-emerald)]"
                          : "bg-[var(--bg-elevated)] border-[var(--border-pitch)] text-[var(--ink-muted)]"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="pitch-card p-5 lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-pitch)] pb-4">
                <div>
                  <p className="text-xs font-mono text-[var(--ink-muted)]">RECOMMENDED CALL ON WINNING TOSS</p>
                  <p className="text-3xl font-black text-[var(--accent-emerald)] mt-1">
                    {tossResult.recommendedCall}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono text-[var(--ink-muted)]">MODEL CONFIDENCE</p>
                  <p className="text-3xl font-black text-[var(--accent-amber)] mt-1">
                    {tossResult.decisionConfidence}%
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span>{tossTeamA} Edge: {tossResult.teamAEdge}%</span>
                  <span>{tossTeamB} Edge: {100 - tossResult.teamAEdge}%</span>
                </div>
                <div className="h-3 rounded-full overflow-hidden flex bg-[#1b3129]">
                  <div className="h-full bg-[var(--accent-emerald)]" style={{ width: `${tossResult.teamAEdge}%` }} />
                  <div className="h-full bg-[var(--accent-amber)]" style={{ width: `${100 - tossResult.teamAEdge}%` }} />
                </div>
              </div>

              <ul className="space-y-2.5 text-sm text-[var(--ink-muted)]">
                {tossResult.reasoning.map((line, i) => (
                  <li key={i} className="pitch-surface p-3 text-[var(--ink-primary)]/90">
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {tab === "predictor" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="pitch-card p-5 lg:col-span-5 space-y-4">
              <h2 className="text-lg font-bold">Live T20 Scenario Simulator</h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Adjust overs, runs, wickets, and target to test our score-projection and logistic chase-probability equations in real time.
              </p>

              <RangeField label="Target Score" value={simTarget} min={120} max={240} onChange={setSimTarget} />
              <RangeField label="Current Runs" value={simRuns} min={0} max={235} onChange={setSimRuns} />
              <RangeField label="Overs Completed" value={simOvers} min={1} max={19} onChange={setSimOvers} />
              <RangeField label="Wickets Lost" value={simWickets} min={0} max={9} onChange={setSimWickets} />

              <label className="block space-y-1 text-xs">
                <span className="text-[var(--ink-muted)] font-medium">Venue Par Context</span>
                <select
                  value={simVenueId}
                  onChange={(e) => setSimVenueId(e.target.value)}
                  className="w-full rounded-lg px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-pitch)] text-sm"
                >
                  {DEMO_VENUES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} (Par {v.t20Avg})
                    </option>
                  ))}
                </select>
              </label>
            </section>

            <section className="pitch-card p-5 lg:col-span-7 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <StatTile label="Projected Final" value={`${scoreResult.projectedTotal}`} accent="emerald" />
                <StatTile label="Likely Band" value={`${scoreResult.lowRange}–${scoreResult.highRange}`} />
                <StatTile label="Venue Par (T20)" value={`${scoreResult.parForVenue}`} accent="amber" />
                <StatTile label="Current RR" value={`${scoreResult.currentRunRate}`} />
                <StatTile label="Required RR" value={`${winResult.requiredRR}`} />
                <StatTile label="Chasing Win %" value={`${winResult.chasingPct}%`} accent="emerald" />
              </div>

              <div className="pitch-surface p-4 space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span>Chasing Team: {winResult.chasingPct}% ({winResult.pressureLabel})</span>
                  <span>Defending Team: {winResult.defendingPct}%</span>
                </div>
                <div className="h-3.5 rounded-full overflow-hidden flex bg-[#0a1812]">
                  <div className="h-full bg-[var(--accent-emerald)] transition-all" style={{ width: `${winResult.chasingPct}%` }} />
                  <div className="h-full bg-[var(--accent-amber)] transition-all" style={{ width: `${winResult.defendingPct}%` }} />
                </div>
                <p className="text-xs text-[var(--ink-muted)] pt-1">
                  Formula note: projections use deterministic run-rate, wicket-in-hand decay, venue par scaling, and a logistic chase curve — zero black-box claims.
                </p>
              </div>
            </section>
          </div>
        )}

        {tab === "venues" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={venueQuery}
                  onChange={(e) => setVenueQuery(e.target.value)}
                  placeholder="Search stadium, city, or country..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-pitch)] text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["All", "Batting", "Balanced", "Spin", "Pace"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPitchFilter(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                      pitchFilter === p
                        ? "bg-[var(--accent-emerald)] text-[#05120c] border-[var(--accent-emerald)]"
                        : "bg-[var(--bg-card)] border-[var(--border-pitch)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVenues.map((v) => (
                <article key={v.id} className="pitch-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm">{v.name}</h3>
                      <p className="text-xs text-[var(--ink-muted)]">{v.city}, {v.country} · Cap {v.capacity}</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]">
                      {v.pitchType}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                    <div className="pitch-surface py-2">
                      <div className="font-bold text-sm">{v.t20Avg}</div>
                      <div className="text-[10px] text-[var(--ink-muted)]">T20 Avg</div>
                    </div>
                    <div className="pitch-surface py-2">
                      <div className="font-bold text-sm">{v.odiAvg}</div>
                      <div className="text-[10px] text-[var(--ink-muted)]">ODI Avg</div>
                    </div>
                    <div className="pitch-surface py-2">
                      <div className="font-bold text-sm">{v.batFirstWinPct}%</div>
                      <div className="text-[10px] text-[var(--ink-muted)]">Bat 1st</div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[11px] font-mono">
                    <MiniBar label="Spin" value={v.spinRating} color="#10b981" />
                    <MiniBar label="Pace" value={v.paceRating} color="#f59e0b" />
                    <MiniBar label="Dew" value={Math.round(v.dewFactor * 100)} color="#38bdf8" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[var(--border-pitch)] py-4 text-xs text-[var(--ink-muted)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <span>Cricket Oracle AI — offline demo telemetry; connect CricAPI/cricketdata via server-side env vars (see .env.example).</span>
          <span className="font-mono">Next.js 16 · React 19 · Recharts · TypeScript</span>
        </div>
      </footer>
    </div>
  );
}

function StatTile({ label, value, accent }: { label: string; value: string; accent?: "emerald" | "amber" }) {
  const col =
    accent === "emerald"
      ? "text-[var(--accent-emerald)]"
      : accent === "amber"
      ? "text-[var(--accent-amber)]"
      : "text-[var(--ink-primary)]";
  return (
    <div className="pitch-surface px-3 py-2.5 min-w-[100px]">
      <div className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">{label}</div>
      <div className={`text-base font-bold font-mono mt-0.5 ${col}`}>{value}</div>
    </div>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-1 text-xs">
      <div className="flex justify-between">
        <span className="text-[var(--ink-muted)] font-medium">{label}</span>
        <span className="font-mono font-bold text-[var(--accent-emerald)]">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-emerald-500"
      />
    </label>
  );
}

function MiniBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-9 text-[var(--ink-muted)]">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-[#091510] overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
      <span className="w-8 text-right">{value}</span>
    </div>
  );
}
