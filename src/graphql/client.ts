import { print } from "graphql";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

/** Browser-side fetch of a generated, typed GraphQL document against /api/graphql. */
export async function clientQuery<TResult, TVariables extends Record<string, unknown>>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables?: TVariables,
  signal?: AbortSignal,
): Promise<TResult> {
  const res = await fetch("/api/graphql", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query: print(document), variables }),
    signal,
  });
  const json = (await res.json()) as { data?: TResult; errors?: Array<{ message: string }> };
  if (!res.ok || json.errors?.length) {
    throw new Error(json.errors?.[0]?.message ?? `GraphQL request failed (${res.status})`);
  }
  return json.data as TResult;
}
