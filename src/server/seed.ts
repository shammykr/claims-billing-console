/**
 * Deterministic, fully synthetic claims data. No real patients, providers,
 * or payers — identifiers are generated from a seeded PRNG so every build
 * renders the same dataset.
 */

export type ClaimStatus = "SUBMITTED" | "PENDING" | "PAID" | "DENIED";

export type DenialReasonRecord = {
  code: string;
  description: string;
};

export type ClaimRecord = {
  id: string;
  patientRef: string;
  payer: string;
  provider: string;
  procedureCode: string;
  procedureDescription: string;
  serviceDate: string;
  submittedDate: string;
  status: ClaimStatus;
  billedAmount: number;
  paidAmount: number;
  denialReason: DenialReasonRecord | null;
};

// Common CARC-style denial reasons (descriptions paraphrased).
export const DENIAL_REASONS: DenialReasonRecord[] = [
  { code: "CO-16", description: "Missing or incomplete claim information" },
  { code: "CO-197", description: "Prior authorization not obtained" },
  { code: "CO-50", description: "Not deemed medically necessary" },
  { code: "CO-29", description: "Timely filing limit expired" },
  { code: "CO-18", description: "Duplicate claim or service" },
  { code: "CO-97", description: "Service bundled into another procedure" },
  { code: "CO-27", description: "Patient coverage terminated" },
];

const PAYERS = ["Northwind Health", "Bluepine Mutual", "Cedarline Care", "Harbor Point Insurance", "Summit Plan Co."];
const PROVIDERS = ["Lakeside Family Clinic", "Riverbend Orthopedics", "Maple Imaging Center", "Oakview Cardiology"];
const PROCEDURES: Array<[string, string, number]> = [
  ["99213", "Office visit, established patient", 145],
  ["99214", "Office visit, moderate complexity", 210],
  ["72148", "MRI lumbar spine w/o contrast", 1350],
  ["93000", "Electrocardiogram, complete", 95],
  ["29881", "Knee arthroscopy, meniscectomy", 4200],
  ["71046", "Chest X-ray, 2 views", 120],
  ["80053", "Comprehensive metabolic panel", 68],
];

// Weighted so denial reasons have a realistic, uneven distribution.
const DENIAL_WEIGHTS = [26, 20, 15, 10, 9, 8, 5];

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, items: T[]): T {
  return items[Math.floor(rand() * items.length)];
}

function weightedIndex(rand: () => number, weights: number[]): number {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r < 0) return i;
  }
  return weights.length - 1;
}

function isoDate(base: Date, offsetDays: number): string {
  const d = new Date(base.getTime() + offsetDays * 86_400_000);
  return d.toISOString().slice(0, 10);
}

function generateClaims(count: number): ClaimRecord[] {
  const rand = mulberry32(20260115);
  const start = new Date("2026-01-05T00:00:00Z");
  const claims: ClaimRecord[] = [];

  for (let i = 0; i < count; i++) {
    const [procedureCode, procedureDescription, basePrice] = pick(rand, PROCEDURES);
    const billedAmount = Math.round(basePrice * (0.9 + rand() * 0.3) * 100) / 100;
    const r = rand();
    const status: ClaimStatus = r < 0.42 ? "PAID" : r < 0.7 ? "DENIED" : r < 0.86 ? "PENDING" : "SUBMITTED";
    const serviceOffset = Math.floor(rand() * 300);

    claims.push({
      id: `CLM-${String(10001 + i)}`,
      patientRef: `PT-${String(Math.floor(rand() * 90000) + 10000)}`,
      payer: pick(rand, PAYERS),
      provider: pick(rand, PROVIDERS),
      procedureCode,
      procedureDescription,
      serviceDate: isoDate(start, serviceOffset),
      submittedDate: isoDate(start, serviceOffset + 2 + Math.floor(rand() * 10)),
      status,
      billedAmount,
      paidAmount: status === "PAID" ? Math.round(billedAmount * (0.6 + rand() * 0.3) * 100) / 100 : 0,
      denialReason: status === "DENIED" ? DENIAL_REASONS[weightedIndex(rand, DENIAL_WEIGHTS)] : null,
    });
  }

  return claims.sort((a, b) => b.submittedDate.localeCompare(a.submittedDate));
}

export const CLAIMS: ClaimRecord[] = generateClaims(150);
