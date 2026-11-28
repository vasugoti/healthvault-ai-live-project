import { ShieldCheck, FileSearch, LineChart, MessageSquareQuote, Sparkles } from "lucide-react";

export function BrandMark({ dark = false }: { dark?: boolean }) {
  return (
    <div className="brand">
      <div
        className="brand-mark"
        style={dark
          ? { background: "#fff", boxShadow: "0 4px 12px -4px rgba(255,255,255,0.3)" }
          : undefined}
      >
        <ShieldCheck size={19} color={dark ? "#2168D5" : "white"} strokeWidth={2.3} />
      </div>
      <div>
        <div className="brand-name" style={dark ? { color: "#fff" } : undefined}>
          HealthVault <span style={{ color: dark ? "#7FB8F9" : "var(--primary)" }}>AI</span>
        </div>
        <div className="brand-tag" style={dark ? { color: "#7BAFD4" } : undefined}>
          Personal Health Intelligence
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: FileSearch,
    title: "Structured extraction",
    desc: "Turns any lab report format into clean, verifiable data points.",
  },
  {
    icon: LineChart,
    title: "Longitudinal trends",
    desc: "Tracks every metric across all your reports over time.",
  },
  {
    icon: MessageSquareQuote,
    title: "Grounded AI answers",
    desc: "AI responses cite your own records — never guesswork.",
  },
];

export default function AuthAside({ title, subtitle }: { title: React.ReactNode; subtitle: string }) {
  return (
    <aside className="auth-aside">
      <BrandMark dark />

      <div className="animate-slide-up">
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: "0.35rem",
            fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase",
            padding: "0.2rem 0.6rem", borderRadius: "999px",
            background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)",
            color: "#A6C8E8",
          }}>
            <Sparkles size={11} /> AI-Powered
          </span>
        </div>
        <h1>{title}</h1>
        <p>{subtitle}</p>

        <div style={{ marginTop: "2rem", display: "flex", flexDirection: "column", gap: "1rem" }} className="stagger">
          {FEATURES.map(({ icon: Icon, title: t, desc }) => (
            <div key={t} className="auth-feature">
              <span className="auth-feature-icon"><Icon size={17} /></span>
              <div>
                <strong>{t}</strong>
                <span>{desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-note">
        <strong>No diagnoses. Ever.</strong> HealthVault AI describes what your data shows — never what it means medically.
      </div>
    </aside>
  );
}
