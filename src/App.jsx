import { useState, useEffect } from "react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// ─── FAKE DATA ───────────────────────────────────────────────
const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

const spendingHistory = [
  { month: "Jul", income: 2400, expenses: 1820, saved: 580 },
  { month: "Aoû", income: 2400, expenses: 2100, saved: 300 },
  { month: "Sep", income: 2650, expenses: 1950, saved: 700 },
  { month: "Oct", income: 2400, expenses: 2280, saved: 120 },
  { month: "Nov", income: 2400, expenses: 1760, saved: 640 },
  { month: "Déc", income: 2900, expenses: 2650, saved: 250 },
  { month: "Jan", income: 2400, expenses: 1890, saved: 510 },
  { month: "Fév", income: 2400, expenses: 1720, saved: 680 },
  { month: "Mar", income: 2400, expenses: 2020, saved: 380 },
];

const forecast = [
  { month: "Mar", actual: 2020, predicted: null },
  { month: "Avr", actual: null, predicted: 1980 },
  { month: "Mai", actual: null, predicted: 1850 },
  { month: "Jun", actual: null, predicted: 2050 },
];

const categories = [
  { name: "Logement", amount: 750, budget: 750, color: "#4a7fb5", pct: 39 },
  { name: "Alimentation", amount: 380, budget: 400, color: "#6aa86a", pct: 20 },
  { name: "Transport", amount: 210, budget: 200, color: "#e0a840", pct: 11 },
  { name: "Loisirs", amount: 290, budget: 250, color: "#c46a6a", pct: 15 },
  { name: "Santé", amount: 85, budget: 100, color: "#8a7ab5", pct: 4 },
  { name: "Autres", amount: 185, budget: 200, color: "#7aa8a0", pct: 11 },
];

const transactions = [
  { id: 1, label: "Loyer Novembre", category: "Logement", amount: -750, date: "01 Mar", anomaly: false },
  { id: 2, label: "Monoprix Opéra", category: "Alimentation", amount: -67.40, date: "02 Mar", anomaly: false },
  { id: 3, label: "Navigo Mensuel", category: "Transport", amount: -86.40, date: "03 Mar", anomaly: false },
  { id: 4, label: "Restaurant Le Zinc", category: "Loisirs", amount: -142.00, date: "04 Mar", anomaly: true },
  { id: 5, label: "Salaire Mars", category: "Revenu", amount: 2400, date: "05 Mar", anomaly: false },
  { id: 6, label: "Pharmacie Lafayette", category: "Santé", amount: -34.50, date: "06 Mar", anomaly: false },
  { id: 7, label: "Netflix", category: "Loisirs", amount: -17.99, date: "07 Mar", anomaly: false },
  { id: 8, label: "Uber x4 cette semaine", category: "Transport", amount: -89.60, date: "08 Mar", anomaly: true },
  { id: 9, label: "Carrefour Market", category: "Alimentation", amount: -43.20, date: "09 Mar", anomaly: false },
  { id: 10, label: "Concert Accor Arena", category: "Loisirs", amount: -98.00, date: "10 Mar", anomaly: false },
];

const mlInsights = [
  { type: "anomaly", icon: "⚠", color: "#e0a840", title: "Dépense inhabituelle détectée", desc: "Restaurant Le Zinc (142€) dépasse de 3.2σ votre moyenne loisirs. Isolation Forest score: 0.87." },
  { type: "anomaly", icon: "⚠", color: "#c46a6a", title: "Transport en hausse", desc: "4 trajets Uber cette semaine (+340% vs moyenne). Modèle prédit dépassement budget transport." },
  { type: "forecast", icon: "◈", color: "#4a7fb5", title: "Prévision Avril", desc: "ARIMA prédit des dépenses de 1 980€ en avril. Économies estimées : +420€ vs ce mois." },
  { type: "tip", icon: "✦", color: "#6aa86a", title: "Optimisation détectée", desc: "Réduire loisirs de 15% permettrait d'atteindre votre objectif d'épargne de 600€/mois." },
];

// ─── CUSTOM TOOLTIP ──────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1a1f2e", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "10px 14px", fontSize: "0.75rem", fontFamily: "'DM Mono',monospace" }}>
      <div style={{ color: "#6a8fb5", marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, display: "flex", gap: 8, alignItems: "center" }}>
          <span>{p.name}:</span><span style={{ color: "#e8e4dc" }}>{p.value}€</span>
        </div>
      ))}
    </div>
  );
};

// ─── STAT CARD ───────────────────────────────────────────────
function StatCard({ label, value, sub, trend, color, delay }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), delay || 0); }, []);
  return (
    <div style={{
      background: "#131820",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: 16,
      padding: "1.4rem 1.6rem",
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(16px)",
      transition: "all 0.5s ease",
    }}>
      <div style={{ fontSize: "0.62rem", fontFamily: "'DM Mono',monospace", color: "#5a6070", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "0.8rem" }}>{label}</div>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "1.9rem", fontWeight: 700, color: color || "#e8e4dc", letterSpacing: "-0.02em", lineHeight: 1 }}>{value}</div>
      <div style={{ marginTop: "0.6rem", display: "flex", alignItems: "center", gap: 6 }}>
        {trend && <span style={{ fontSize: "0.68rem", color: trend > 0 ? "#6aa86a" : "#c46a6a", fontFamily: "'DM Mono',monospace" }}>{trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%</span>}
        <span style={{ fontSize: "0.68rem", color: "#4a5060", fontFamily: "'DM Mono',monospace" }}>{sub}</span>
      </div>
    </div>
  );
}

// ─── MAIN DASHBOARD ──────────────────────────────────────────
export default function FinSight() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedTx, setSelectedTx] = useState(null);

  const totalExpenses = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  const anomalyCount = transactions.filter(t => t.anomaly).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:#0d1117;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%{opacity:0.4}50%{opacity:1}100%{opacity:0.4}}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-thumb{background:#2a3040;border-radius:4px;}
      `}</style>

      <div style={{ minHeight: "100vh", background: "#0d1117", color: "#e8e4dc", fontFamily: "'DM Mono', monospace" }}>

        {/* SIDEBAR */}
        <div style={{ position: "fixed", left: 0, top: 0, bottom: 0, width: 220, background: "#0a0e14", borderRight: "1px solid rgba(255,255,255,0.05)", padding: "1.8rem 1.4rem", display: "flex", flexDirection: "column", zIndex: 50 }}>
          <div style={{ marginBottom: "2.5rem" }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "1.3rem", fontWeight: 800, color: "#e8e4dc", letterSpacing: "-0.02em" }}>Fin<span style={{ color: "#4a7fb5" }}>Sight</span></div>
            <div style={{ fontSize: "0.6rem", color: "#3a4050", letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 2 }}>ML Finance Dashboard</div>
          </div>

          {[
            { id: "overview", icon: "◈", label: "Vue d'ensemble" },
            { id: "transactions", icon: "≡", label: "Transactions" },
            { id: "ml", icon: "⬡", label: "Insights ML" },
            { id: "forecast", icon: "◌", label: "Prévisions" },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} style={{
              display: "flex", alignItems: "center", gap: "0.7rem",
              padding: "0.65rem 0.9rem", borderRadius: 10, marginBottom: "0.3rem",
              background: activeTab === item.id ? "rgba(74,127,181,0.12)" : "transparent",
              border: `1px solid ${activeTab === item.id ? "rgba(74,127,181,0.25)" : "transparent"}`,
              color: activeTab === item.id ? "#6a9fd8" : "#4a5060",
              cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: "0.75rem",
              textAlign: "left", transition: "all 0.2s",
            }}>
              <span style={{ fontSize: "0.85rem" }}>{item.icon}</span>{item.label}
            </button>
          ))}

          <div style={{ marginTop: "auto", padding: "1rem", background: "rgba(74,127,181,0.07)", border: "1px solid rgba(74,127,181,0.12)", borderRadius: 12 }}>
            <div style={{ fontSize: "0.6rem", color: "#3a4a5a", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.4rem" }}>Modèles actifs</div>
            {["Random Forest", "Isolation Forest", "ARIMA"].map(m => (
              <div key={m} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#4a7fb5", animation: "shimmer 2s ease infinite" }} />
                <span style={{ fontSize: "0.62rem", color: "#4a6070" }}>{m}</span>
              </div>
            ))}
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div style={{ marginLeft: 220, padding: "2rem 2.5rem" }}>

          {/* HEADER */}
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "2rem", animation: "fadeUp 0.5s ease" }}>
            <div>
              <div style={{ fontSize: "0.62rem", color: "#3a4050", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "0.3rem" }}>Mars 2026</div>
              <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: "1.8rem", fontWeight: 800, color: "#e8e4dc", letterSpacing: "-0.02em" }}>
                {activeTab === "overview" && "Vue d'ensemble"}
                {activeTab === "transactions" && "Transactions"}
                {activeTab === "ml" && "Insights ML"}
                {activeTab === "forecast" && "Prévisions ARIMA"}
              </h1>
            </div>
            {anomalyCount > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(224,168,64,0.1)", border: "1px solid rgba(224,168,64,0.25)", borderRadius: 10, padding: "0.5rem 1rem" }}>
                <span style={{ color: "#e0a840", fontSize: "0.8rem" }}>⚠</span>
                <span style={{ fontSize: "0.7rem", color: "#a08030" }}>{anomalyCount} anomalie{anomalyCount > 1 ? "s" : ""} détectée{anomalyCount > 1 ? "s" : ""}</span>
              </div>
            )}
          </div>

          {/* ── OVERVIEW TAB ── */}
          {activeTab === "overview" && (
            <div style={{ animation: "fadeUp 0.5s ease" }}>
              {/* STAT CARDS */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
                <StatCard label="Revenus" value="2 400€" sub="ce mois" trend={0} delay={0} color="#e8e4dc" />
                <StatCard label="Dépenses" value={`${totalExpenses.toFixed(0)}€`} sub="ce mois" trend={-8} delay={80} color="#c46a6a" />
                <StatCard label="Épargne" value="381€" sub="projeté" trend={12} delay={160} color="#6aa86a" />
                <StatCard label="Score ML" value="87/100" sub="santé financière" delay={240} color="#4a7fb5" />
              </div>

              {/* CHARTS ROW */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                {/* Spending history */}
                <div style={{ background: "#131820", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "1.4rem" }}>
                  <div style={{ fontSize: "0.62rem", color: "#5a6070", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "1.2rem" }}>Revenus vs Dépenses — 9 mois</div>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={spendingHistory}>
                      <defs>
                        <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4a7fb5" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#4a7fb5" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#c46a6a" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#c46a6a" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" tick={{ fill: "#3a4050", fontSize: 10, fontFamily: "'DM Mono'" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#3a4050", fontSize: 10, fontFamily: "'DM Mono'" }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="income" name="Revenus" stroke="#4a7fb5" fill="url(#incGrad)" strokeWidth={2} dot={false} />
                      <Area type="monotone" dataKey="expenses" name="Dépenses" stroke="#c46a6a" fill="url(#expGrad)" strokeWidth={2} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Category pie */}
                <div style={{ background: "#131820", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "1.4rem" }}>
                  <div style={{ fontSize: "0.62rem", color: "#5a6070", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "1.2rem" }}>Répartition</div>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie data={categories} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="pct" strokeWidth={0}>
                        {categories.map((c, i) => <Cell key={i} fill={c.color} opacity={0.85} />)}
                      </Pie>
                      <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "#1a1f2e", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: "0.7rem", fontFamily: "'DM Mono'" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
                    {categories.slice(0, 4).map((c, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ width: 6, height: 6, borderRadius: "50%", background: c.color }} />
                          <span style={{ fontSize: "0.65rem", color: "#4a5060" }}>{c.name}</span>
                        </div>
                        <span style={{ fontSize: "0.65rem", color: "#6a7080" }}>{c.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* BUDGET BARS */}
              <div style={{ background: "#131820", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "1.4rem" }}>
                <div style={{ fontSize: "0.62rem", color: "#5a6070", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "1.2rem" }}>Budgets par catégorie</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.2rem" }}>
                  {categories.map((cat, i) => {
                    const pct = Math.min((cat.amount / cat.budget) * 100, 100);
                    const over = cat.amount > cat.budget;
                    return (
                      <div key={i}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <span style={{ fontSize: "0.7rem", color: "#6a7080" }}>{cat.name}</span>
                          <span style={{ fontSize: "0.7rem", color: over ? "#c46a6a" : "#4a5060" }}>{cat.amount}€ / {cat.budget}€</span>
                        </div>
                        <div style={{ height: 5, background: "rgba(255,255,255,0.05)", borderRadius: 10, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${pct}%`, background: over ? "#c46a6a" : cat.color, borderRadius: 10, transition: "width 0.8s ease" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── TRANSACTIONS TAB ── */}
          {activeTab === "transactions" && (
            <div style={{ animation: "fadeUp 0.5s ease" }}>
              <div style={{ background: "#131820", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
                <div style={{ padding: "1.2rem 1.6rem", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.62rem", color: "#5a6070", letterSpacing: "0.12em", textTransform: "uppercase" }}>Mars 2026 · {transactions.length} transactions</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#e0a840" }} />
                    <span style={{ fontSize: "0.62rem", color: "#5a6070" }}>= anomalie ML</span>
                  </div>
                </div>
                {transactions.map((tx, i) => (
                  <div key={tx.id} onClick={() => setSelectedTx(selectedTx?.id === tx.id ? null : tx)} style={{
                    display: "grid", gridTemplateColumns: "1fr auto auto auto",
                    alignItems: "center", gap: "1rem",
                    padding: "1rem 1.6rem",
                    borderBottom: "1px solid rgba(255,255,255,0.03)",
                    background: selectedTx?.id === tx.id ? "rgba(74,127,181,0.06)" : tx.anomaly ? "rgba(224,168,64,0.04)" : "transparent",
                    cursor: "pointer", transition: "background 0.2s",
                    animation: `fadeUp 0.4s ease both`, animationDelay: `${i * 40}ms`,
                  }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {tx.anomaly && <span style={{ fontSize: "0.65rem", color: "#e0a840" }}>⚠</span>}
                        <span style={{ fontSize: "0.82rem", color: "#c8c4bc" }}>{tx.label}</span>
                      </div>
                      <span style={{ fontSize: "0.65rem", color: "#3a4050" }}>{tx.category}</span>
                    </div>
                    <span style={{ fontSize: "0.65rem", color: "#3a4050", fontFamily: "'DM Mono',monospace" }}>{tx.date}</span>
                    <span style={{ fontSize: "0.62rem", color: "#2a3040", background: "rgba(255,255,255,0.03)", padding: "2px 8px", borderRadius: 4 }}>{tx.category}</span>
                    <span style={{ fontSize: "0.85rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, color: tx.amount > 0 ? "#6aa86a" : tx.anomaly ? "#e0a840" : "#c8c4bc", textAlign: "right" }}>
                      {tx.amount > 0 ? "+" : ""}{tx.amount.toFixed(2)}€
                    </span>
                  </div>
                ))}
                {selectedTx?.anomaly && (
                  <div style={{ padding: "1rem 1.6rem", background: "rgba(224,168,64,0.06)", borderTop: "1px solid rgba(224,168,64,0.12)" }}>
                    <div style={{ fontSize: "0.65rem", color: "#e0a840", marginBottom: 4 }}>⚠ Anomalie détectée par Isolation Forest</div>
                    <div style={{ fontSize: "0.72rem", color: "#6a7080", lineHeight: 1.6 }}>
                      Cette transaction dévie significativement de vos habitudes. Score d'anomalie: <span style={{ color: "#e0a840" }}>0.87</span> (seuil: 0.65). Catégorie {selectedTx.category} dépasse votre moyenne de <span style={{ color: "#e0a840" }}>+2.8σ</span>.
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── ML INSIGHTS TAB ── */}
          {activeTab === "ml" && (
            <div style={{ animation: "fadeUp 0.5s ease" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                {mlInsights.map((insight, i) => (
                  <div key={i} style={{
                    background: "#131820", border: `1px solid ${insight.color}22`,
                    borderRadius: 16, padding: "1.4rem",
                    animation: `fadeUp 0.5s ease both`, animationDelay: `${i * 80}ms`,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.8rem" }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: `${insight.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem", color: insight.color }}>{insight.icon}</div>
                      <span style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 600, color: "#c8c4bc" }}>{insight.title}</span>
                    </div>
                    <p style={{ fontSize: "0.74rem", color: "#4a5a6a", lineHeight: 1.7 }}>{insight.desc}</p>
                  </div>
                ))}
              </div>
              {/* Model accuracy */}
              <div style={{ background: "#131820", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "1.4rem" }}>
                <div style={{ fontSize: "0.62rem", color: "#5a6070", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "1.2rem" }}>Performance des modèles</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
                  {[
                    { name: "Random Forest", task: "Catégorisation", metric: "Accuracy", value: "94.2%", color: "#4a7fb5" },
                    { name: "Isolation Forest", task: "Détection anomalies", metric: "F1-Score", value: "0.891", color: "#e0a840" },
                    { name: "ARIMA(2,1,2)", task: "Prévision dépenses", metric: "RMSE", value: "68€", color: "#6aa86a" },
                  ].map((m, i) => (
                    <div key={i} style={{ background: `${m.color}0a`, border: `1px solid ${m.color}20`, borderRadius: 12, padding: "1.1rem" }}>
                      <div style={{ fontSize: "0.65rem", color: m.color, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.4rem" }}>{m.name}</div>
                      <div style={{ fontSize: "0.7rem", color: "#3a4a5a", marginBottom: "0.8rem" }}>{m.task}</div>
                      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "#e8e4dc" }}>{m.value}</div>
                      <div style={{ fontSize: "0.6rem", color: "#3a4050", marginTop: 2 }}>{m.metric}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── FORECAST TAB ── */}
          {activeTab === "forecast" && (
            <div style={{ animation: "fadeUp 0.5s ease" }}>
              <div style={{ background: "#131820", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "1.6rem", marginBottom: "1rem" }}>
                <div style={{ fontSize: "0.62rem", color: "#5a6070", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "0.6rem" }}>Prévision ARIMA — Dépenses mensuelles</div>
                <div style={{ fontSize: "0.72rem", color: "#3a4a5a", marginBottom: "1.4rem" }}>Modèle ARIMA(2,1,2) entraîné sur 9 mois · RMSE: 68€ · IC 95%</div>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={[...spendingHistory, ...forecast.slice(1)]}>
                    <defs>
                      <linearGradient id="foreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4a7fb5" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#4a7fb5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" tick={{ fill: "#3a4050", fontSize: 10, fontFamily: "'DM Mono'" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#3a4050", fontSize: 10, fontFamily: "'DM Mono'" }} axisLine={false} tickLine={false} domain={[1400, 2800]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="expenses" name="Réel" stroke="#c46a6a" fill="transparent" strokeWidth={2} dot={{ fill: "#c46a6a", r: 3 }} connectNulls={false} />
                    <Area type="monotone" dataKey="predicted" name="Prévu" stroke="#4a7fb5" fill="url(#foreGrad)" strokeWidth={2} strokeDasharray="5 4" dot={{ fill: "#4a7fb5", r: 3 }} connectNulls={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
                {[{ month: "Avril", value: "1 980€", delta: "-40€", trend: "down" }, { month: "Mai", value: "1 850€", delta: "-170€", trend: "down" }, { month: "Juin", value: "2 050€", delta: "+30€", trend: "up" }].map((f, i) => (
                  <div key={i} style={{ background: "#131820", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "1.2rem", animation: `fadeUp 0.5s ease both`, animationDelay: `${i * 80}ms` }}>
                    <div style={{ fontSize: "0.6rem", color: "#3a4050", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>Prévision {f.month}</div>
                    <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "1.6rem", fontWeight: 700, color: "#e8e4dc" }}>{f.value}</div>
                    <div style={{ fontSize: "0.7rem", color: f.trend === "down" ? "#6aa86a" : "#c46a6a", marginTop: 4 }}>{f.delta} vs ce mois</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
