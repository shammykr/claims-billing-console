"use client";

import { useEffect } from "react";
import { Button, Card } from "@/components/ui";
import { captureClientException } from "@/lib/monitoring/sentry";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    captureClientException(error);
  }, [error]);

  return (
    <Card title="Something went wrong">
      <p className="mb-4 text-sm text-slate-700">The error has been reported{error.digest ? ` (ref ${error.digest})` : ""}.</p>
      <Button variant="secondary" size="sm" onClick={reset}>
        Try again
      </Button>
    </Card>
  );
}
