import { ButtonLink, Card } from "@/components/ui";

export default function ClaimNotFound() {
  return (
    <Card title="Claim not found">
      <p className="mb-4 text-sm text-slate-700">No claim exists with that ID.</p>
      <ButtonLink href="/claims" variant="secondary" size="sm">
        Back to claims
      </ButtonLink>
    </Card>
  );
}
