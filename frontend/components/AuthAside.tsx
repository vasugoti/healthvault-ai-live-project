import { ShieldCheck, FileSearch, LineChart, MessageSquareQuote } from "lucide-react";

export function BrandMark({ dark = false }: { dark?: boolean }) {
  return (
    <div className="brand">
      <div className="brand-mark" style={dark ? { background: "#fff" } : undefined}>
        <ShieldCheck size={18} color={dark ? "#1769AA" : "white"} strokeWidth={2.4} />
      </div>
      <div>
        <div className="brand-name" style={dark ? { color: "#fff" } : undefined}>HealthVault AI</div>
        <div className="brand-tag" style={dark ? { color: "#9CC3E4" } : undefined}>Personal Health Intelligence</div>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: FileSearch, title: "Structured extraction", desc: "Turns any lab report format into clean, verifiable values." },
  { icon: LineChart, title: "Longitudinal trends", desc: "Tracks every metric across all of your reports over time." },
  { icon: MessageSquareQuote, title: "Grounded answers", desc: "AI responses cite your own records — never guesswork." },
];

export default function AuthAside({ title, subtitle }: { title: React.ReactNode; subtitle: string }) {
  return (
    <aside className="auth-aside">
      <BrandMark dark />

      <div className="animate-slide-up">
        <h1>{title}</h1>
        <p>{subtitle}</p>

        <div style={{ marginTop: "2.25rem", display: "flex", flexDirection: "column", gap: "1.125rem" }} className="stagger">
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
