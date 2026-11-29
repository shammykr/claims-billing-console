import type { Resolvers } from "./generated/resolvers";
import { CLAIMS } from "@/server/seed";

const STATUSES = ["SUBMITTED", "PENDING", "PAID", "DENIED"] as const;

export const resolvers: Resolvers = {
  Query: {
    claims: (_parent, { status }) => {
      const nodes = status ? CLAIMS.filter((c) => c.status === status) : CLAIMS;
      return {
        nodes,
        totalCount: nodes.length,
        statusCounts: STATUSES.map((s) => ({
          status: s,
          count: CLAIMS.filter((c) => c.status === s).length,
        })),
      };
    },
    claim: (_parent, { id }) => CLAIMS.find((c) => c.id === id) ?? null,
    denialReasonBreakdown: (_parent, { payer }) => {
      const buckets = new Map<string, { code: string; description: string; count: number; deniedAmount: number }>();
      for (const c of CLAIMS) {
        if (c.status !== "DENIED" || !c.denialReason) continue;
        if (payer && c.payer !== payer) continue;
        const b = buckets.get(c.denialReason.code) ?? { ...c.denialReason, count: 0, deniedAmount: 0 };
        b.count += 1;
        b.deniedAmount = Math.round((b.deniedAmount + c.billedAmount) * 100) / 100;
        buckets.set(b.code, b);
      }
      return [...buckets.values()].sort((a, b) => b.count - a.count);
    },
    payers: () => [...new Set(CLAIMS.map((c) => c.payer))].sort(),
  },
};
