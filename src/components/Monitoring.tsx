"use client";

import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { initSentryClient } from "@/lib/monitoring/sentry";

/**
 * Reports Core Web Vitals (LCP, CLS, INP, FCP, TTFB) to the console and to
 * /api/vitals, and boots Sentry in the browser when a DSN is configured.
 */
export function Monitoring() {
  useReportWebVitals((metric) => {
    const payload = {
      name: metric.name,
      value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value) / (metric.name === "CLS" ? 1000 : 1),
      rating: metric.rating,
      id: metric.id,
      navigationType: metric.navigationType,
      page: window.location.pathname,
    };
    console.info("[web-vitals]", payload);
    const body = JSON.stringify(payload);
    if (!navigator.sendBeacon?.("/api/vitals", body)) {
      void fetch("/api/vitals", { method: "POST", body, keepalive: true });
    }
  });

  useEffect(() => {
    void initSentryClient();
  }, []);

  return null;
}
