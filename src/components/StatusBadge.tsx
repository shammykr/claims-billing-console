import { Badge } from "@/components/ui";
import type { ClaimStatus } from "@/graphql/generated/operations";
import { STATUS_META } from "@/lib/format";

export function StatusBadge({ status }: { status: ClaimStatus }) {
  const meta = STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
