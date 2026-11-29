import type { BadgeTone } from "@/components/ui";
import type { ClaimStatus } from "@/graphql/generated/operations";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatUsd = (n: number) => usd.format(n);

export const STATUS_META: Record<ClaimStatus, { label: string; tone: BadgeTone }> = {
  SUBMITTED: { label: "Submitted", tone: "info" },
  PENDING: { label: "Pending", tone: "warning" },
  PAID: { label: "Paid", tone: "success" },
  DENIED: { label: "Denied", tone: "danger" },
};

export const STATUS_ORDER: ClaimStatus[] = ["SUBMITTED", "PENDING", "PAID", "DENIED"];

/** Parse a `?status=` query value (lowercase in URLs) into the GraphQL enum. */
export function parseStatus(value: string | string[] | undefined): ClaimStatus | undefined {
  const v = (Array.isArray(value) ? value[0] : value)?.toUpperCase();
  return STATUS_ORDER.find((s) => s === v);
}
