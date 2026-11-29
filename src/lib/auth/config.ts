/**
 * Firebase web config. NEXT_PUBLIC_* values are inlined at build time, so
 * they're available in the browser, in middleware, and on the server.
 * When the API key / project ID are unset the app runs in "demo mode" with
 * auth gating disabled (used for local dev and the Lighthouse CI job).
 */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

export const authEnabled = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

export const SESSION_COOKIE = "__session";
