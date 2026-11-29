import Link from "next/link";
import type { Metadata } from "next";
import { Card, FilterBar, Table, type Column } from "@/components/ui";
import { StatusBadge } from "@/components/StatusBadge";
import { serverQuery } from "@/graphql/server";
import { ClaimsDocument, type ClaimsQuery } from "@/graphql/generated/operations";
import { STATUS_META, STATUS_ORDER, formatUsd, parseStatus } from "@/lib/format";

export const metadata: Metadata = { title: "Claims" };
export const dynamic = "force-dynamic";

type Row = ClaimsQuery["claims"]["nodes"][number];

const columns: Column<Row>[] = [
  {
    key: "id",
    header: "Claim",
    cell: (c) => (
      <Link href={`/claims/${c.id}`} className="font-medium text-brand-700 hover:underline">
        {c.id}
      </Link>
    ),
  },
  { key: "patient", header: "Patient ref", cell: (c) => c.patientRef },
  { key: "payer", header: "Payer", cell: (c) => c.payer },
  { key: "cpt", header: "CPT", cell: (c) => c.procedureCode },
  { key: "submitted", header: "Submitted", cell: (c) => c.submittedDate },
  { key: "status", header: "Status", cell: (c) => <StatusBadge status={c.status} /> },
  { key: "denial", header: "Denial", cell: (c) => c.denialReason?.code ?? "—" },
  { key: "billed", header: "Billed", align: "right", cell: (c) => formatUsd(c.billedAmount) },
  { key: "paid", header: "Paid", align: "right", cell: (c) => formatUsd(c.paidAmount) },
];

export default async function ClaimsPage({
  searchParams,
}: {
  searchParams: { status?: string | string[] };
}) {
  const status = parseStatus(searchParams.status);
  const { claims } = await serverQuery(ClaimsDocument, { status });

  const counts = new Map(claims.statusCounts.map((s) => [s.status, s.count]));
  const allCount = claims.statusCounts.reduce((sum, s) => sum + s.count, 0);
  const options = [
    { label: "All", value: "all", count: allCount },
    ...STATUS_ORDER.map((s) => ({ label: STATUS_META[s].label, value: s.toLowerCase(), count: counts.get(s) ?? 0 })),
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Claims</h1>
      <Card
        title={status ? `${STATUS_META[status].label} claims` : "All claims"}
        description={`${claims.totalCount} claims · synthetic data`}
      >
        <div className="mb-4">
          <FilterBar
            label="Status"
            options={options}
            active={status ? status.toLowerCase() : "all"}
            hrefFor={(v) => (v === "all" ? "/claims" : `/claims?status=${v}`)}
          />
        </div>
        <Table caption="Claims" columns={columns} rows={claims.nodes} rowKey={(c) => c.id} emptyMessage="No claims with this status." />
      </Card>
    </div>
  );
}
