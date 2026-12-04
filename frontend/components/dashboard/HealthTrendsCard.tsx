"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { metricsApi } from "@/lib/api";
import { Button, Card, Skeleton } from "@/components/ui";

export interface DashboardMetricItem {
  id: string; metric_name: string; metric_category: string; value: number; unit: string;
  measured_at: string | null; verification_status: string; document_id: string;
}

export function HealthTrendsCard({ metrics, loading, error, onRetry }: {
  metrics: DashboardMetricItem[]; loading: boolean; error?: string | null; onRetry: () => void;
}) {
  const choices = useMemo(() => Array.from(new Map(metrics.map(m => [m.metric_name + "|" + m.unit, m])).values()), [metrics]);
  const [selection, setSelection] = useState("");
  const metric = choices.find(m => m.id === selection) ?? choices[0];
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{id: string; readings: DashboardMetricItem[]; failed?: boolean} | null>(null);
  useEffect(() => {
    if (!metric) return;
    let current = true;
    metricsApi.series(metric.id).then(({data}) => {
      const readings = (data.measurements as DashboardMetricItem[])
        .filter(m => m.unit === metric.unit && Number.isFinite(m.value) && m.measured_at && Number.isFinite(Date.parse(m.measured_at)))
        .sort((a,b) => Date.parse(a.measured_at!) - Date.parse(b.measured_at!));
      if (current) setResult({id: metric.id, readings});
    }).catch(() => { if (current) setResult({id: metric.id, readings: [], failed: true}); });
    return () => { current = false; };
  }, [metric, attempt]);
  return <Card className="hv-panel">
    <div className="hv-panel-head"><h2>Health trends</h2>
      {metric && <select aria-label="Select metric" value={metric.id} onChange={e => setSelection(e.target.value)}>
        {choices.map(m => <option key={m.id} value={m.id}>{m.metric_name} ({m.unit})</option>)}
      </select>}
    </div>
    {error || (result?.id === metric?.id && result?.failed) ? <p role="alert">{error || "Unable to load readings."} <Button size="sm" variant="secondary" onClick={error ? onRetry : () => { setResult(null); retry(n => n+1); }}>Retry</Button></p>
      : loading || (metric && result?.id !== metric.id) ? <Skeleton className="h-44 w-full" />
      : !result?.readings.length ? <p className="hv-chart-empty">No readings to review yet.</p>
      : <div className="hv-line" role="region" aria-label={metric.metric_name + " in " + metric.unit}>
          <span>{metric.unit}</span>
          <ResponsiveContainer width="100%" height={165}>
            <LineChart data={result.readings} margin={{top: 8, left: 0, right: 14, bottom: 0}}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4"/>
              <XAxis dataKey="measured_at" tickFormatter={d => format(new Date(d), "d MMM")} tickLine={false} axisLine={false} minTickGap={25}/>
              <YAxis width={40} domain={["auto","auto"]} tickLine={false} axisLine={false}/>
              <Tooltip labelFormatter={d => format(new Date(String(d)), "d MMM yyyy")} contentStyle={{background:"var(--surface)", borderColor:"var(--border)"}}/>
              <Line dataKey="value" name={metric.metric_name} unit={" " + metric.unit} stroke="var(--chart-1)" strokeWidth={3} dot={{r:3, fill:"var(--surface)", strokeWidth:2}} isAnimationActive={false}/>
            </LineChart>
          </ResponsiveContainer>
        </div>}
  </Card>;
}
