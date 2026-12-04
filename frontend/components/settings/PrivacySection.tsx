"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { settingsApi } from "@/lib/api";

interface DataSummaryItem {
  category: string;
  count: number;
  description: string;
}

export function PrivacySection() {
  const [dataSummary, setDataSummary] = useState<DataSummaryItem[] | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await settingsApi.getDataSummary();
      setDataSummary(res.data.what_we_store || []);
    } catch {
      setError("We couldn't load your stored data summary right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Privacy &amp; data</CardTitle>
        <CardDescription>
          All data is stored in your local PostgreSQL database. No data is
          shared with third parties. AI responses are generated using Google
          Gemini — your health data is sent to Google&apos;s API for processing.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        {loading ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : error ? (
          <div className="p-6">
            <Alert variant="danger">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <AlertTitle>Unable to load data summary</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>{error}</p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={loadSummary}
                >
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-surface-2/60 hover:bg-surface-2/60">
                <TableHead className="ps-6">Category</TableHead>
                <TableHead>Count</TableHead>
                <TableHead className="pe-6">Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(dataSummary || []).map((item) => (
                <TableRow key={item.category}>
                  <TableCell className="ps-6 font-medium">
                    {item.category}
                  </TableCell>
                  <TableCell className="font-mono font-semibold tabular-nums">
                    {item.count}
                  </TableCell>
                  <TableCell className="pe-6 whitespace-normal text-xs text-muted-foreground">
                    {item.description}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
