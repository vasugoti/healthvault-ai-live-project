import type { CSSProperties } from "react";
import { Card, Button, Skeleton } from "@/components/ui";
import type { DashboardDocumentItem } from "./RecentRecordsCard";

export function recordType(type: string | null) {
  return (type?.trim() || "Document").replace(/_/g, " ").toLowerCase();
}

export function RecordTypesCard({ records, loading, error, onRetry }: {
  records: DashboardDocumentItem[]; loading: boolean; error?: string | null; onRetry: () => void;
}) {
  const counts = new Map<string, number>();
  for (const record of records) {
    const key = recordType(record.document_type);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const groups = Array.from(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  let offset = 0;
  const segments: string[] = [];
  for (const [index, [, count]] of groups.entries()) {
    const start = offset;
    offset += count / records.length * 100;
    segments.push(`var(--chart-${index % 6 + 1}) ${start}% ${offset}%`);
  }
  return <Card className="hv-panel">
    <h2>Record types</h2>
    {error ? <div role="alert">{error} <Button variant="secondary" size="sm" onClick={onRetry}>Retry</Button></div>
      : loading ? <Skeleton className="h-40 w-full" />
      : <div className="hv-types">
        <div className="hv-donut" style={{ "--segments": segments.length ? `conic-gradient(${segments.join(",")})` : "var(--border)" } as CSSProperties}>
          <div><strong>{records.length}</strong><span>Total records</span></div>
        </div>
        {groups.length ? <ul>{groups.map(([name, count], index) => <li key={name}><i style={{background: `var(--chart-${index % 6 + 1})`}} /><span>{name}</span><b>{count}</b></li>)}</ul>
          : <p>Upload your first report to see your record types.</p>}
      </div>}
  </Card>;
}
