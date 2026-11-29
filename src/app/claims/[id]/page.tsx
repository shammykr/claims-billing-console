import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Badge, ButtonLink, Card } from "@/components/ui";
import { StatusBadge } from "@/components/StatusBadge";
import { serverQuery } from "@/graphql/server";
import { ClaimDocument } from "@/graphql/generated/operations";
import { formatUsd } from "@/lib/format";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  return { title: params.id };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{children}</dd>
    </div>
  );
}

export default async function ClaimDetailPage({ params }: { params: { id: string } }) {
  const { claim } = await serverQuery(ClaimDocument, { id: params.id });
  if (!claim) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="flex items-center gap-3 text-2xl font-semibold">
          {claim.id} <StatusBadge status={claim.status} />
        </h1>
        <ButtonLink href="/claims" variant="secondary" size="sm">
          ← Back to claims
        </ButtonLink>
      </div>

      {claim.denialReason && (
        <Card title="Why this claim was denied" className="border-red-200">
          <div className="flex items-start gap-3">
            <Badge tone="danger">{claim.denialReason.code}</Badge>
            <p className="text-sm text-slate-800">{claim.denialReason.description}</p>
          </div>
        </Card>
      )}

      <Card title="Claim details">
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Field label="Patient ref">{claim.patientRef}</Field>
          <Field label="Payer">{claim.payer}</Field>
          <Field label="Provider">{claim.provider}</Field>
          <Field label="Procedure">
            {claim.procedureCode} — {claim.procedureDescription}
          </Field>
          <Field label="Service date">{claim.serviceDate}</Field>
          <Field label="Submitted">{claim.submittedDate}</Field>
          <Field label="Billed">{formatUsd(claim.billedAmount)}</Field>
          <Field label="Paid">{formatUsd(claim.paidAmount)}</Field>
          <Field label="Patient / write-off">{formatUsd(claim.billedAmount - claim.paidAmount)}</Field>
        </dl>
      </Card>
    </div>
  );
}
