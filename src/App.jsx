import { useState, useEffect } from "react";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const STAGES = [
  {
    id: "requirements", label: "Requirements", icon: "📋", color: "#4F46E5", colorLight: "#EEF2FF",
    fields: [
      { id: "featureName", label: "Feature name", type: "text", placeholder: "e.g. User Authentication" },
      { id: "clientRequest", label: "What the client wants", type: "textarea", placeholder: "Describe what the client communicated — goals, context, any informal notes..." },
      { id: "clarifications", label: "Clarifying questions asked & answers received", type: "textarea", placeholder: "List each question you asked and the client's answer..." },
      { id: "finalRequirement", label: "Finalised requirement (your structured version)", type: "textarea", placeholder: "Your clean, structured summary of what needs to be built..." },
    ],
  },
  {
    id: "development", label: "Development", icon: "⚙️", color: "#0891B2", colorLight: "#ECFEFF",
    fields: [
      { id: "techStack", label: "Tech / stack used", type: "text", placeholder: "e.g. React, Node.js, PostgreSQL" },
      { id: "approach", label: "How it was built (flow / logic)", type: "textarea", placeholder: "Describe the overall approach, key logic, how pieces connect..." },
      { id: "decisions", label: "Key decisions made & why", type: "textarea", placeholder: "Any architectural or design decisions you made and the reasoning..." },
      { id: "dependencies", label: "Dependencies / integrations", type: "text", placeholder: "e.g. Stripe API, internal auth service..." },
    ],
  },
  {
    id: "deployment", label: "Pre-Deployment", icon: "🚀", color: "#D97706", colorLight: "#FFFBEB",
    fields: [
      { id: "envVars", label: "Environment variables to set", type: "textarea", placeholder: "List all env vars needed in production and what they do..." },
      { id: "configChanges", label: "Config changes needed", type: "textarea", placeholder: "Any server config, feature flags, DB migrations, etc..." },
      { id: "deploySteps", label: "Deployment steps", type: "textarea", placeholder: "Step-by-step actions to take before / during deployment..." },
      { id: "rollback", label: "Rollback plan if something breaks", type: "textarea", placeholder: "What to do if it fails in production..." },
    ],
  },
  {
    id: "documentation", label: "Documentation", icon: "📝", color: "#059669", colorLight: "#ECFDF5",
    fields: [
      { id: "summary", label: "Feature summary (what it does)", type: "textarea", placeholder: "Plain English: what this feature does and why it exists..." },
      { id: "userFlow", label: "User flow", type: "textarea", placeholder: "Step-by-step: what happens from start to finish when a user uses this feature..." },
      { id: "edgeCases", label: "Edge cases to watch out for", type: "textarea", placeholder: "Known edge cases that could cause bugs or unexpected behavior..." },
      { id: "deploymentNotes", label: "Deployment notes (for future reference)", type: "textarea", placeholder: "Anything important about the production environment specific to this feature..." },
    ],
  },
];

const inputStyle = {
  width: "100%", fontSize: 14, padding: "8px 10px",
  borderRadius: "var(--border-radius-md)",
  border: "0.5px solid var(--color-border-tertiary)",
  background: "var(--color-background-secondary)",
  color: "var(--color-text-primary)",
  fontFamily: "var(--font-sans)",
  boxSizing: "border-box",
};

function SetupScreen({ onSave }) {
  const [url, setUrl] = useState("");
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);

  async function handleConnect() {
    if (!url.trim() || !key.trim()) { setError("Both fields are required."); return; }
    setTesting(true); setError("");
    try {
      const client = createClient(url.trim(), key.trim());
      const { error: e } = await client.from("features").select("id").limit(1);
      if (e) { setError(`Connection failed: ${e.message}`); setTesting(false); return; }
      onSave(url.trim(), key.trim());
    } catch (e) {
      setError("Could not connect. Check your URL and key.");
    }
    setTesting(false);
  }

  const sqlBlock = `create table features (\n  id text primary key,\n  created_at timestamptz default now(),\n  feature_data jsonb,\n  completed boolean default false,\n  current_stage int default 0\n);`;

  return (
    <div style={{ padding: "1.5rem 0" }}>
      <h2 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 500 }}>Connect Supabase</h2>
      <p style={{ margin: "0 0 1.5rem", fontSize: 14, color: "var(--color-text-secondary)" }}>
        One-time setup. Your feature docs will be stored in your own Supabase database.
      </p>

      <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem", marginBottom: "1.5rem", border: "0.5px solid var(--color-border-tertiary)" }}>
        <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>Step 1 — Create the table in Supabase</p>
        <p style={{ margin: "0 0 8px", fontSize: 13, color: "var(--color-text-secondary)" }}>Go to your Supabase project → SQL Editor → paste and run this:</p>
        <pre style={{ margin: 0, fontSize: 12, background: "var(--color-background-primary)", padding: "10px 12px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)", overflowX: "auto", color: "var(--color-text-primary)", lineHeight: 1.6 }}>{sqlBlock}</pre>
        <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--color-text-secondary)" }}>
          Step 2 — Go to <strong style={{ fontWeight: 500 }}>Project Settings → API</strong> and copy your <strong style={{ fontWeight: 500 }}>Project URL</strong> and <strong style={{ fontWeight: 500 }}>anon public key</strong>.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: "1rem" }}>
        <div>
          <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>Supabase Project URL</label>
          <input type="text" placeholder="https://xxxxxxxxxxxx.supabase.co" value={url} onChange={e => setUrl(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>Supabase Anon Key</label>
          <input type="password" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." value={key} onChange={e => setKey(e.target.value)} style={inputStyle} />
        </div>
      </div>

      {error && <p style={{ fontSize: 13, color: "var(--color-text-danger)", marginBottom: 10 }}>{error}</p>}

      <button onClick={handleConnect} disabled={testing} style={{ padding: "9px 20px", fontSize: 14, cursor: testing ? "not-allowed" : "pointer", borderRadius: "var(--border-radius-md)", background: "#4F46E5", color: "#fff", border: "none", fontWeight: 500, opacity: testing ? 0.7 : 1 }}>
        {testing ? "Testing connection..." : "Connect & save →"}
      </button>
    </div>
  );
}

export default function App() {
  const [supabase, setSupabase] = useState(null);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [view, setView] = useState("home");
  const [features, setFeatures] = useState([]);
  const [activeFeature, setActiveFeature] = useState(null);
  const [activeStage, setActiveStage] = useState(0);
  const [saving, setSaving] = useState(false);
  const [loadingFeatures, setLoadingFeatures] = useState(false);

  useEffect(() => { loadConfig(); }, []);

  async function loadConfig() {
    try {
      const res = await window.storage.get("supabase-config");
      if (res?.value) {
        const { url, key } = JSON.parse(res.value);
        const client = createClient(url, key);
        setSupabase(client);
      }
    } catch {}
    setConfigLoaded(true);
  }

  async function handleSetupSave(url, key) {
    await window.storage.set("supabase-config", JSON.stringify({ url, key }));
    setSupabase(createClient(url, key));
  }

  useEffect(() => {
    if (supabase && view === "home") fetchFeatures();
  }, [supabase, view]);

  async function fetchFeatures() {
    setLoadingFeatures(true);
    const { data } = await supabase.from("features").select("*").order("created_at", { ascending: false });
    setFeatures(data || []);
    setLoadingFeatures(false);
  }

  async function saveFeature(feature) {
    setSaving(true);
    const row = {
      id: feature.id,
      created_at: feature.created_at,
      feature_data: feature.data || {},
      completed: feature.completed || false,
      current_stage: feature.currentStage || 0,
    };
    await supabase.from("features").upsert(row);
    setSaving(false);
  }

  async function deleteFeature(id) {
    await supabase.from("features").delete().eq("id", id);
    setFeatures(prev => prev.filter(f => f.id !== id));
  }

  function rowToFeature(row) {
    return {
      id: row.id,
      created_at: row.created_at,
      data: row.feature_data || {},
      completed: row.completed,
      currentStage: row.current_stage,
    };
  }

  function startNew() {
    setActiveFeature({ id: crypto.randomUUID(), created_at: new Date().toISOString(), data: {}, completed: false, currentStage: 0 });
    setActiveStage(0);
    setView("new");
  }

  function openFeature(row) {
    setActiveFeature(rowToFeature(row));
    setActiveStage(0);
    setView("detail");
  }

  function updateField(stageId, fieldId, value) {
    setActiveFeature(prev => ({
      ...prev,
      data: { ...prev.data, [stageId]: { ...(prev.data[stageId] || {}), [fieldId]: value } },
    }));
  }

  async function handleSaveAndNext() {
    const updated = { ...activeFeature, currentStage: Math.max(activeFeature.currentStage, activeStage + 1) };
    if (activeStage === STAGES.length - 1) updated.completed = true;
    setActiveFeature(updated);
    await saveFeature(updated);
    if (activeStage < STAGES.length - 1) setActiveStage(activeStage + 1);
    else setView("home");
  }

  async function handleSaveDraft() { await saveFeature(activeFeature); }

  function getFeatureName(f) {
    const data = f.feature_data || f.data || {};
    return data?.requirements?.featureName || "Untitled Feature";
  }

  function getCompletion(row) {
    const data = row.feature_data || row.data || {};
    const total = STAGES.reduce((acc, s) => {
      const sd = data[s.id] || {};
      return acc + s.fields.filter(f => sd[f.id]?.trim()).length;
    }, 0);
    const max = STAGES.reduce((acc, s) => acc + s.fields.length, 0);
    return Math.round((total / max) * 100);
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  if (!configLoaded) return <div style={{ padding: "3rem", textAlign: "center", fontSize: 14, color: "var(--color-text-secondary)" }}>Loading...</div>;
  if (!supabase) return <SetupScreen onSave={handleSetupSave} />;

  if (view === "home") {
    return (
      <div style={{ padding: "1.5rem 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 500 }}>Feature Workflow</h2>
            <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--color-text-secondary)" }}>Requirements → Development → Deployment → Docs</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={async () => { await window.storage.delete("supabase-config"); setSupabase(null); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "var(--color-text-tertiary)", padding: "4px 8px" }}>Disconnect</button>
            <button onClick={startNew} style={{ padding: "8px 16px", fontSize: 14, cursor: "pointer", borderRadius: "var(--border-radius-md)" }}>+ New Feature</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: "2rem" }}>
          {STAGES.map(s => (
            <div key={s.id} style={{ background: s.colorLight, borderRadius: "var(--border-radius-md)", padding: "10px 12px", border: `1px solid ${s.color}22` }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: s.color }}>{s.label}</div>
            </div>
          ))}
        </div>

        {loadingFeatures ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-secondary)", fontSize: 14 }}>Loading features...</div>
        ) : features.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem 1rem", border: "0.5px dashed var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>📁</div>
            <p style={{ color: "var(--color-text-secondary)", fontSize: 14, margin: 0 }}>No features yet. Start by adding your first one.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {features.map(row => {
              const completion = getCompletion(row);
              return (
                <div key={row.id} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "14px 16px", cursor: "pointer" }} onClick={() => openFeature(row)}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontWeight: 500, fontSize: 15 }}>{getFeatureName(row)}</span>
                        {row.completed && <span style={{ fontSize: 11, padding: "2px 8px", background: "#ECFDF5", color: "#059669", borderRadius: "var(--border-radius-md)", fontWeight: 500 }}>Complete</span>}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 4 }}>Started {formatDate(row.created_at)}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Progress</div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{completion}%</div>
                      </div>
                      <button onClick={e => { e.stopPropagation(); if (confirm("Delete this feature?")) deleteFeature(row.id); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "var(--color-text-tertiary)", padding: 4 }}>✕</button>
                    </div>
                  </div>
                  <div style={{ marginTop: 10, height: 4, background: "var(--color-background-secondary)", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${completion}%`, background: "#4F46E5", borderRadius: 2 }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const stage = STAGES[activeStage];
  const stageData = activeFeature?.data?.[stage.id] || {};

  return (
    <div style={{ padding: "1.5rem 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1.5rem" }}>
        <button onClick={() => setView("home")} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "var(--color-text-secondary)", padding: 0 }}>← Back</button>
        <span style={{ color: "var(--color-border-tertiary)" }}>|</span>
        <span style={{ fontSize: 15, fontWeight: 500 }}>{getFeatureName(activeFeature)}</span>
        {saving && <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Saving...</span>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginBottom: "1.5rem" }}>
        {STAGES.map((s, i) => {
          const isActive = i === activeStage;
          const isDone = i < (activeFeature?.currentStage || 0);
          return (
            <button key={s.id} onClick={() => setActiveStage(i)} style={{ padding: "8px 10px", borderRadius: "var(--border-radius-md)", border: isActive ? `1.5px solid ${s.color}` : "0.5px solid var(--color-border-tertiary)", background: isActive ? s.colorLight : "var(--color-background-primary)", cursor: "pointer", textAlign: "left" }}>
              <div style={{ fontSize: 14 }}>{s.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 500, color: isActive ? s.color : "var(--color-text-secondary)", marginTop: 2 }}>{s.label}</div>
              {isDone && <div style={{ fontSize: 10, color: "#059669", marginTop: 2 }}>✓ Saved</div>}
            </button>
          );
        })}
      </div>

      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1.25rem", paddingBottom: "1rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
          <span style={{ fontSize: 20 }}>{stage.icon}</span>
          <span style={{ fontWeight: 500, fontSize: 16 }}>{stage.label}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {stage.fields.map(field => (
            <div key={field.id}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>{field.label}</label>
              {field.type === "textarea" ? (
                <textarea rows={4} placeholder={field.placeholder} value={stageData[field.id] || ""} onChange={e => updateField(stage.id, field.id, e.target.value)}
                  style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }} />
              ) : (
                <input type="text" placeholder={field.placeholder} value={stageData[field.id] || ""} onChange={e => updateField(stage.id, field.id, e.target.value)} style={inputStyle} />
              )}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: "1.5rem", paddingTop: "1rem", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
          <button onClick={handleSaveDraft} style={{ padding: "8px 16px", fontSize: 14, cursor: "pointer", borderRadius: "var(--border-radius-md)" }}>Save draft</button>
          <button onClick={handleSaveAndNext} style={{ padding: "8px 20px", fontSize: 14, cursor: "pointer", borderRadius: "var(--border-radius-md)", background: stage.color, color: "#fff", border: "none", fontWeight: 500 }}>
            {activeStage < STAGES.length - 1 ? "Save & next →" : "Complete feature ✓"}
          </button>
        </div>
      </div>
    </div>
  );
}
