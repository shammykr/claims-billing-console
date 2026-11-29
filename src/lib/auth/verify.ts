import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import { firebaseConfig } from "./config";

// Google's public keys for Firebase ID tokens. Works in the Edge runtime
// (middleware) without firebase-admin or a service account.
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

export async function verifyIdToken(token: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${firebaseConfig.projectId}`,
    audience: firebaseConfig.projectId,
    algorithms: ["RS256"],
  });
  if (!payload.sub) throw new Error("Token has no subject");
  return payload;
}
