"use client";

import { useEffect, useState } from "react";
import { Card, FilterBar, Table, type Column } from "@/components/ui";
import { clientQuery } from "@/graphql/client";
import {
  DenialReasonBreakdownDocument,
  type DenialReasonBreakdownQuery,
} from "@/graphql/generated/operations";
import { formatUsd } from "@/lib/format";

type Bucket = DenialReasonBreakdownQuery["denialReasonBreakdown"][number];

const columns: Column<Bucket>[] = [
  { key: "code", header: "Code", cell: (b) => <span className="font-medium">{b.code}</span> },
  { key: "desc", header: "Reason", cell: (b) => b.description },
  { key: "count", header: "Denied claims", align: "right", cell: (b) => b.count },
  { key: "amount", header: "Denied amount", align: "right", cell: (b) => formatUsd(b.deniedAmount) },
];

export function DenialBreakdown({ initial }: { initial: DenialReasonBreakdownQuery }) {
  const [payer, setPayer] = useState("all");
  const [data, setData] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (payer === "all" && data === initial) return;
    const ctrl = new AbortController();
    setLoading(true);
    clientQuery(DenialReasonBreakdownDocument, { payer: payer === "all" ? undefined : payer }, ctrl.signal)
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e: Error) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payer]);

  const buckets = data.denialReasonBreakdown;
  const total = buckets.reduce((s, b) => s + b.count, 0);
  const max = Math.max(1, ...buckets.map((b) => b.count));

  return (
    <Card
      title="Denied claims by reason"
      description={`${total} denied claims${payer === "all" ? "" : ` · ${payer}`}`}
    >
      <div className="mb-5">
        <FilterBar
          label="Payer"
          options={[{ label: "All", value: "all" }, ...initial.payers.map((p) => ({ label: p, value: p }))]}
          active={payer}
          onSelect={setPayer}
        />
      </div>

      {error && <p className="mb-4 text-sm text-red-700">Failed to load: {error}</p>}

      <ul className={loading ? "space-y-2 opacity-60" : "space-y-2"} aria-label="Denial reason bar chart">
        {buckets.map((b) => (
          <li key={b.code} className="grid grid-cols-[5rem_1fr_3rem] items-center gap-3 text-sm">
            <span className="font-medium text-slate-700">{b.code}</span>
            <div className="h-5 rounded bg-slate-100" title={b.description}>
              <div className="h-5 rounded bg-red-500" style={{ width: `${(b.count / max) * 100}%` }} />
            </div>
            <span className="text-right tabular-nums text-slate-700">{b.count}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <Table caption="Denial reasons" columns={columns} rows={buckets} rowKey={(b) => b.code} emptyMessage="No denied claims." />
      </div>
    </Card>
  );
}
