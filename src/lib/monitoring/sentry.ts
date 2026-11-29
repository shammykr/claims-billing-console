/**
 * Sentry is optional: with NEXT_PUBLIC_SENTRY_DSN unset every helper here is
 * a no-op and the Sentry SDK is never downloaded by the browser.
 */
export const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN ?? "";

const commonOptions = {
  dsn: SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  tracesSampleRate: 0.1,
};

let clientInit: Promise<typeof import("@sentry/nextjs") | null> | null = null;

/** Initialise the browser SDK once (lazy-loaded chunk). */
export function initSentryClient() {
  if (!SENTRY_DSN) return Promise.resolve(null);
  clientInit ??= import("@sentry/nextjs").then((Sentry) => {
    Sentry.init(commonOptions);
    return Sentry;
  });
  return clientInit;
}

export function captureClientException(error: unknown) {
  void initSentryClient().then((Sentry) => Sentry?.captureException(error));
}

export async function initSentryServer() {
  if (!SENTRY_DSN) return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.init(commonOptions);
}
