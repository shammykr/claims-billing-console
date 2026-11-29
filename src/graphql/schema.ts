export const typeDefs = /* GraphQL */ `
  enum ClaimStatus {
    SUBMITTED
    PENDING
    PAID
    DENIED
  }

  type DenialReason {
    code: String!
    description: String!
  }

  type Claim {
    id: ID!
    patientRef: String!
    payer: String!
    provider: String!
    procedureCode: String!
    procedureDescription: String!
    serviceDate: String!
    submittedDate: String!
    status: ClaimStatus!
    billedAmount: Float!
    paidAmount: Float!
    denialReason: DenialReason
  }

  type StatusCount {
    status: ClaimStatus!
    count: Int!
  }

  type ClaimConnection {
    nodes: [Claim!]!
    totalCount: Int!
    statusCounts: [StatusCount!]!
  }

  type DenialReasonBucket {
    code: String!
    description: String!
    count: Int!
    deniedAmount: Float!
  }

  type Query {
    claims(status: ClaimStatus): ClaimConnection!
    claim(id: ID!): Claim
    denialReasonBreakdown(payer: String): [DenialReasonBucket!]!
    payers: [String!]!
  }
`;
