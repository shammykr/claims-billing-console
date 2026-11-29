"use client";

import { useEffect } from "react";
import { captureClientException } from "@/lib/monitoring/sentry";

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    captureClientException(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", padding: 32 }}>
        <h1>Something went wrong</h1>
        <p>The error has been reported.</p>
      </body>
    </html>
  );
}
