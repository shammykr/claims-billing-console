import type { Metadata } from "next";
import { serverQuery } from "@/graphql/server";
import { DenialReasonBreakdownDocument } from "@/graphql/generated/operations";
import { DenialBreakdown } from "./DenialBreakdown";

export const metadata: Metadata = { title: "Denial reasons" };
export const dynamic = "force-dynamic";

export default async function DenialsPage() {
  // Server-rendered initial data; the client component refetches via /api/graphql on payer change.
  const initial = await serverQuery(DenialReasonBreakdownDocument, {});
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Denial reasons</h1>
      <DenialBreakdown initial={initial} />
    </div>
  );
}
