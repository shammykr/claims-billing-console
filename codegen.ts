import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "src/graphql/schema.ts",
  documents: "src/graphql/operations/**/*.graphql",
  generates: {
    // Typed documents + operation result/variable types, shared by client and server.
    "src/graphql/generated/operations.ts": {
      plugins: ["typescript-operations", "typed-document-node"],
      config: { enumsAsTypes: true, avoidOptionals: { field: true, inputValue: false } },
    },
    // Resolver signatures for the Yoga server, mapped onto the seed record types.
    "src/graphql/generated/resolvers.ts": {
      plugins: ["typescript", "typescript-resolvers"],
      config: {
        enumsAsTypes: true,
        useTypeImports: true,
        mappers: {
          Claim: "@/server/seed#ClaimRecord",
          DenialReason: "@/server/seed#DenialReasonRecord",
        },
      },
    },
  },
};

export default config;
