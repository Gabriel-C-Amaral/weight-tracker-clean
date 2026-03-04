"use client";
import { useState, useEffect, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from "recharts";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseDate(str) {
  const [d, m, y] = str.split("/").map(Number);
  return new Date(2000 + y, m - 1, d);
}

function todayFormatted() {
  const now = new Date();
  return `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getFullYear()).slice(2)}`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "rgba(8,8,20,0.97)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 16px", fontSize: 13 }}>
      <p style={{ color: "#94a3b8", marginBottom: 6, fontWeight: 600 }}>{label}</p>
      {payload.map(p => p.value != null && (
        <p key={p.dataKey} style={{ color: "#60a5fa", margin: "2px 0" }}>
          ⚖️ <strong>{p.value.toFixed(2)} kg</strong>
        </p>
      ))}
    </div>
  );
};

function Stat({ label, value, color = "#cbd5e1" }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 700, color, marginTop: 2 }}>{value}</div>
    </div>
  );
}

function ProgressBar({ current, total }) {
  const pct = Math.min(100, Math.max(0, (current / total) * 100));
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#64748b", marginBottom: 5 }}>
        <span>Progresso até a meta</span>
        <span style={{ color: "#60a5fa", fontWeight: 700 }}>{pct.toFixed(1)}%</span>
      </div>
      <div style={{ background: "rgba(255,255,255,0.07)", borderRadius: 999, height: 8 }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #3b82f655, #60a5fa)", transition: "width 1s ease", boxShadow: "0 0 8px #60a5fa66" }} />
      </div>
    </div>
  );
}

// ─── Setup / Settings Form ────────────────────────────────────────────────────

function SettingsForm({ initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [startWeight, setStartWeight] = useState(initial?.startWeight?.toString() ?? "");
  const [targetWeight, setTargetWeight] = useState(initial?.targetWeight?.toString() ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const isSetup = !initial;

  async function handleSave() {
    const sw = parseFloat(startWeight.replace(",", "."));
    const tw = parseFloat(targetWeight.replace(",", "."));

    if (!name.trim()) return setError("Digite um nome.");
    if (isNaN(sw) || sw < 20 || sw > 500) return setError("Peso inicial inválido (20–500 kg).");
    if (isNaN(tw) || tw < 20 || tw > 500) return setError("Meta inválida (20–500 kg).");

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), startWeight: sw, targetWeight: tw }),
      });
      if (!res.ok) throw new Error();
      const { settings } = await res.json();
      onSave(settings);
    } catch {
      setError("Erro ao salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)",
    borderRadius: 10, padding: "11px 14px", color: "#e8eaf6", fontSize: 15,
    outline: "none", fontFamily: "inherit", width: "100%", boxSizing: "border-box",
  };
  const labelStyle = { display: "block", fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 };

  return (
    <div style={{ background: "linear-gradient(135deg, #0d0d1a 0%, #0a1628 100%)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'Inter', -apple-system, sans-serif" }}>
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: "36px 32px", width: "100%", maxWidth: 400 }}>
        <h2 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 800, background: "linear-gradient(90deg, #60a5fa, #818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          {isSetup ? "Configurar Tracker" : "Editar Configurações"}
        </h2>
        <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 28px" }}>
          {isSetup ? "Configure suas informações para começar a jornada." : "Atualize seus dados pessoais."}
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <label style={labelStyle}>Seu nome</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Ex: João" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Peso inicial (kg)</label>
            <input value={startWeight} onChange={e => setStartWeight(e.target.value)} placeholder="Ex: 95,0" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Meta de peso (kg)</label>
            <input value={targetWeight} onChange={e => setTargetWeight(e.target.value)} placeholder="Ex: 75,0" onKeyDown={e => e.key === "Enter" && handleSave()} style={inputStyle} />
          </div>

          {error && (
            <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.3)", color: "#f87171", fontSize: 13 }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: 10 }}>
            {!isSetup && (
              <button onClick={onCancel} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#94a3b8", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
                Cancelar
              </button>
            )}
            <button onClick={handleSave} disabled={saving} style={{ flex: 2, padding: "12px", borderRadius: 12, border: "none", background: saving ? "rgba(59,130,246,0.4)" : "linear-gradient(135deg,#3b82f6,#6366f1)", color: "#fff", fontWeight: 700, fontSize: 14, cursor: saving ? "not-allowed" : "pointer" }}>
              {saving ? "Salvando..." : isSetup ? "Começar Jornada 🚀" : "Salvar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [settings, setSettings] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [form, setForm] = useState({ date: todayFormatted(), weight: "" });
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [sRes, wRes] = await Promise.all([
        fetch("/api/settings"),
        fetch("/api/weights"),
      ]);
      const { settings: s } = await sRes.json();
      const { entries: e } = await wRes.json();
      setSettings(s);
      setEntries(e ?? []);
    } catch {
      setFeedback({ type: "error", msg: "Erro ao carregar dados." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  async function handleAdd() {
    const w = parseFloat(form.weight.replace(",", "."));
    if (!form.date.match(/^\d{2}\/\d{2}\/\d{2}$/) || isNaN(w) || w < 20 || w > 500) {
      setFeedback({ type: "error", msg: "Data inválida ou peso fora do intervalo (20–500 kg)." });
      setTimeout(() => setFeedback(null), 3000);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/weights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: form.date, weight: w }),
      });
      if (!res.ok) throw new Error();
      const { data } = await res.json();
      setEntries(data);
      setFeedback({ type: "ok", msg: `✓ ${w.toFixed(2)} kg em ${form.date}` });
      setForm(f => ({ ...f, weight: "", date: todayFormatted() }));
      setTimeout(() => setFeedback(null), 4000);
    } catch {
      setFeedback({ type: "error", msg: "Erro ao salvar. Tente novamente." });
      setTimeout(() => setFeedback(null), 3000);
    } finally {
      setSaving(false);
    }
  }

  // ── Loading ──
  if (loading) {
    return (
      <div style={{ background: "linear-gradient(135deg, #0d0d1a 0%, #0a1628 100%)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 16, fontFamily: "'Inter', sans-serif" }}>
        Carregando...
      </div>
    );
  }

  // ── First-time setup ──
  if (!settings) {
    return <SettingsForm onSave={s => { setSettings(s); }} />;
  }

  // ── Edit settings overlay ──
  if (showSettings) {
    return (
      <SettingsForm
        initial={settings}
        onSave={s => { setSettings(s); setShowSettings(false); }}
        onCancel={() => setShowSettings(false)}
      />
    );
  }

  // ── Derived data ──
  const { name, startWeight, targetWeight } = settings;
  const lastEntry = entries.at(-1);
  const currentWeight = lastEntry?.weight ?? startWeight;
  const lost = startWeight - currentWeight;
  const totalToLose = startWeight - targetWeight;
  const lastUpdated = lastEntry?.date ?? "—";

  // YAxis domain
  const allWeights = entries.map(e => e.weight);
  const minW = allWeights.length ? Math.floor(Math.min(...allWeights, targetWeight) - 2) : Math.floor(targetWeight - 5);
  const maxW = allWeights.length ? Math.ceil(Math.max(...allWeights, startWeight) + 2) : Math.ceil(startWeight + 5);

  const inputStyle = { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "9px 14px", color: "#e8eaf6", fontSize: 14, outline: "none", fontFamily: "inherit" };
  const labelStyle = { display: "block", fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 };

  return (
    <div style={{ background: "linear-gradient(135deg, #0d0d1a 0%, #0a1628 100%)", minHeight: "100vh", width: "100%", boxSizing: "border-box", padding: "32px 40px", fontFamily: "'Inter', -apple-system, sans-serif", color: "#e8eaf6" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32, position: "relative" }}>
          <h1 style={{ fontSize: 30, fontWeight: 800, margin: 0, background: "linear-gradient(90deg, #60a5fa, #818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Jornada de {name}
          </h1>
          <p style={{ color: "#94a3b8", marginTop: 6, fontSize: 14 }}>
            Acompanhamento de peso · Atualizado em {lastUpdated}
          </p>
          <button
            onClick={() => setShowSettings(true)}
            title="Editar configurações"
            style={{ position: "absolute", right: 0, top: 4, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "6px 12px", color: "#64748b", fontSize: 13, cursor: "pointer" }}
          >
            ⚙️ Configurações
          </button>
        </div>

        {/* Stats Card */}
        <div style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.15), rgba(99,102,241,0.06))", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 16, padding: "24px 28px", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#60a5fa", boxShadow: "0 0 8px #60a5fa" }} />
            <span style={{ fontWeight: 700, fontSize: 18 }}>{name}</span>
            <span style={{ marginLeft: "auto", fontSize: 26, fontWeight: 800, color: "#60a5fa" }}>{currentWeight.toFixed(2)} kg</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
            <Stat label="Início" value={`${startWeight} kg`} />
            <Stat label="Perdeu" value={lost >= 0 ? `↓ ${lost.toFixed(2)} kg` : `↑ ${Math.abs(lost).toFixed(2)} kg`} color={lost >= 0 ? "#4ade80" : "#f87171"} />
            <Stat label="Progresso" value={`${totalToLose > 0 ? ((lost / totalToLose) * 100).toFixed(1) : 0}%`} color="#4ade80" />
            <Stat label="Meta" value={`${targetWeight} kg`} color="#fbbf24" />
            <Stat label="Falta" value={`${Math.max(0, currentWeight - targetWeight).toFixed(2)} kg`} color="#fb923c" />
          </div>
          <ProgressBar current={lost} total={totalToLose} />
        </div>

        {/* Controls */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", marginBottom: 20 }}>
          <button onClick={() => setShowForm(f => !f)} style={{ padding: "9px 22px", borderRadius: 20, cursor: "pointer", fontWeight: 700, fontSize: 13, background: showForm ? "rgba(255,255,255,0.07)" : "rgba(74,222,128,0.12)", color: showForm ? "#94a3b8" : "#4ade80", border: `1px solid ${showForm ? "rgba(255,255,255,0.1)" : "rgba(74,222,128,0.3)"}` }}>
            {showForm ? "✕ Fechar" : "+ Registrar peso"}
          </button>
        </div>

        {/* Add weight form */}
        {showForm && (
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 16, padding: "20px 24px", marginBottom: 20, display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <div>
              <label style={labelStyle}>Data (DD/MM/AA)</label>
              <input value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} placeholder="04/03/26" style={{ ...inputStyle, width: 120 }} />
            </div>
            <div>
              <label style={labelStyle}>Peso (kg)</label>
              <input value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} onKeyDown={e => e.key === "Enter" && handleAdd()} placeholder="80,00" style={{ ...inputStyle, width: 120 }} />
            </div>
            <button onClick={handleAdd} disabled={saving} style={{ padding: "10px 28px", borderRadius: 10, border: "none", cursor: saving ? "not-allowed" : "pointer", fontWeight: 700, fontSize: 14, opacity: saving ? 0.6 : 1, background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "#fff" }}>
              {saving ? "Salvando..." : "Salvar"}
            </button>
            {feedback && (
              <div style={{ padding: "10px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600, background: feedback.type === "ok" ? "rgba(74,222,128,0.12)" : "rgba(248,113,113,0.12)", color: feedback.type === "ok" ? "#4ade80" : "#f87171", border: `1px solid ${feedback.type === "ok" ? "rgba(74,222,128,0.3)" : "rgba(248,113,113,0.3)"}` }}>
                {feedback.msg}
              </div>
            )}
          </div>
        )}

        {/* Chart */}
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: "24px 16px 16px" }}>
          {entries.length === 0 ? (
            <div style={{ textAlign: "center", color: "#64748b", padding: "60px 0", fontSize: 15 }}>
              Nenhum dado registrado ainda.<br />
              <span style={{ fontSize: 13 }}>Clique em "+ Registrar peso" para começar! 🚀</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={420}>
              <LineChart data={entries} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 10 }} interval={Math.max(0, Math.floor(entries.length / 15))} angle={-40} textAnchor="end" height={55} />
                <YAxis tick={{ fill: "#64748b", fontSize: 11 }} domain={[minW, maxW]} width={38} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={targetWeight} stroke="#fbbf24" strokeDasharray="5 4" strokeOpacity={0.5} label={{ value: `Meta: ${targetWeight} kg`, position: "insideTopLeft", fill: "#fbbf24", fontSize: 10 }} />
                <Line type="monotone" dataKey="weight" stroke="#60a5fa" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: "#60a5fa", stroke: "#fff", strokeWidth: 2 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <p style={{ textAlign: "center", color: "#334155", fontSize: 12, marginTop: 16 }}>
          Weight Tracker · {entries.length} registros
        </p>
      </div>
    </div>
  );
}
