"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import AppLayout from "@/components/AppLayout";
import { searchApi } from "@/lib/api";
import Link from "next/link";
import { Search, FileText, Activity, ArrowRight, Loader2, Calendar, Folder } from "lucide-react";

interface SearchDoc {
  id: string;
  original_filename: string;
  document_type: string | null;
  report_date: string | null;
  lab_name: string | null;
  doctor_name: string | null;
}

interface SearchMetric {
  id: string;
  metric_name: string;
  metric_category: string;
  value: number;
  unit: string;
  measured_at: string | null;
  verification_status: string;
}

export default function SearchPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [documents, setDocuments] = useState<SearchDoc[]>([]);
  const [metrics, setMetrics] = useState<SearchMetric[]>([]);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  useEffect(() => {
    if (!query.trim()) {
      setDocuments([]);
      setMetrics([]);
      setSearched(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchApi.search(query.trim());
        setDocuments(res.data.documents || []);
        setMetrics(res.data.metrics || []);
        setSearched(true);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <AppLayout>
      <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "1.5rem 1rem" }}>
        {/* Header */}
        <div style={{ marginBottom: "1.5rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.5rem" }}>
            Search HealthVault
          </h1>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
            Search across your uploaded documents, lab results, and extracted health metrics.
          </p>
        </div>

        {/* Search Bar */}
        <div style={{ position: "relative", marginBottom: "2rem" }}>
          <Search
            size={20}
            color="var(--text-muted)"
            style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)" }}
          />
          <input
            type="text"
            className="input"
            placeholder="Search by report name, biomarker (e.g. HbA1c, Vitamin D), doctor, or lab..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            style={{
              paddingLeft: "2.75rem",
              paddingRight: "2.75rem",
              fontSize: "1rem",
              height: "50px",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
          />
          {loading && (
            <Loader2
              size={20}
              className="animate-spin"
              color="var(--color-brand-600)"
              style={{ position: "absolute", right: "1rem", top: "50%", transform: "translateY(-50%)" }}
            />
          )}
        </div>

        {/* Results */}
        {searched && (
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {/* Documents Section */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <FileText size={18} color="var(--color-brand-600)" />
                <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
                  Medical Documents ({documents.length})
                </h2>
              </div>

              {documents.length === 0 ? (
                <div style={{ padding: "1.5rem", background: "white", borderRadius: "12px", border: "1px solid var(--border-color)", color: "var(--text-muted)", fontSize: "0.9rem" }}>
                  No documents found matching &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                  {documents.map((doc) => (
                    <Link
                      key={doc.id}
                      href={`/records`}
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <div
                        className="card hover-lift"
                        style={{
                          padding: "1rem 1.25rem",
                          borderRadius: "12px",
                          border: "1px solid var(--border-color)",
                          background: "white",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                          <div style={{
                            padding: "0.5rem",
                            borderRadius: "8px",
                            background: "rgba(37,99,235,0.08)",
                            color: "var(--color-brand-600)",
                          }}>
                            <FileText size={20} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: "0.95rem", color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {doc.original_filename}
                            </div>
                            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                              {doc.report_date && (
                                <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                  <Calendar size={12} /> {doc.report_date}
                                </span>
                              )}
                              {doc.document_type && (
                                <span className="badge badge-info" style={{ textTransform: "capitalize", fontSize: "0.7rem" }}>
                                  {doc.document_type}
                                </span>
                              )}
                            </div>
                            {doc.lab_name && (
                              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                                Lab: {doc.lab_name}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Metrics Section */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <Activity size={18} color="var(--color-brand-600)" />
                <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
                  Health Biomarkers & Metrics ({metrics.length})
                </h2>
              </div>

              {metrics.length === 0 ? (
                <div style={{ padding: "1.5rem", background: "white", borderRadius: "12px", border: "1px solid var(--border-color)", color: "var(--text-muted)", fontSize: "0.9rem" }}>
                  No metrics found matching &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                  {metrics.map((m) => (
                    <Link
                      key={m.id}
                      href={`/metrics/${encodeURIComponent(m.metric_name)}`}
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <div
                        className="card hover-lift"
                        style={{
                          padding: "1rem 1.25rem",
                          borderRadius: "12px",
                          border: "1px solid var(--border-color)",
                          background: "white",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: "0.95rem", color: "var(--text-primary)" }}>
                              {m.metric_name}
                            </div>
                            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                              Category: <span style={{ textTransform: "capitalize" }}>{m.metric_category}</span>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--color-brand-700)" }}>
                              {m.value} <span style={{ fontSize: "0.75rem", fontWeight: 500 }}>{m.unit}</span>
                            </div>
                            {m.measured_at && (
                              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "0.15rem" }}>
                                {new Date(m.measured_at).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Empty Search Prompt */}
        {!query.trim() && (
          <div style={{
            textAlign: "center",
            padding: "4rem 2rem",
            background: "white",
            borderRadius: "16px",
            border: "1px dashed var(--border-color)",
          }}>
            <Search size={40} color="var(--text-muted)" style={{ margin: "0 auto 1rem", opacity: 0.5 }} />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.5rem" }}>
              Search across your complete health record
            </h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", maxWidth: "450px", margin: "0 auto" }}>
              Quickly find any biomarker, blood test, lipid panel, doctor, or uploaded report. Try searching for &ldquo;Glucose&rdquo;, &ldquo;Lipid&rdquo;, or &ldquo;Vitamin D&rdquo;.
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
