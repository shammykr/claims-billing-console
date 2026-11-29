import "server-only";
import { execute, type ExecutionResult } from "graphql";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import { schema } from "./executableSchema";

/**
 * Execute a generated, typed GraphQL document in-process during server
 * rendering. Same schema and documents as the /api/graphql endpoint, but
 * no HTTP round trip.
 */
export async function serverQuery<TResult, TVariables extends Record<string, unknown>>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables?: TVariables,
): Promise<TResult> {
  const result = (await execute({
    schema,
    document,
    variableValues: variables,
  })) as ExecutionResult<TResult>;
  if (result.errors?.length) throw result.errors[0];
  return result.data as TResult;
}
