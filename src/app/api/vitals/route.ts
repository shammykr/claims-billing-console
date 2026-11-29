import { NextResponse } from "next/server";

const METRICS = new Set(["LCP", "CLS", "INP", "FCP", "TTFB", "FID"]);

/** Collects Web Vitals beacons. Logged as JSON lines; swap for a metrics sink in production. */
export async function POST(req: Request) {
  const metric = (await req.json().catch(() => null)) as { name?: string } | null;
  if (!metric?.name || !METRICS.has(metric.name)) {
    return NextResponse.json({ error: "invalid metric" }, { status: 400 });
  }
  console.log(JSON.stringify({ type: "web-vital", at: new Date().toISOString(), ...metric }));
  return new NextResponse(null, { status: 204 });
}
