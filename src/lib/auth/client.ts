"use client";

import { firebaseConfig } from "./config";

/** Lazily load Firebase Auth so pages that don't need it ship no Firebase JS. */
export async function getFirebaseAuth() {
  const [{ initializeApp, getApps }, authMod] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return { auth: authMod.getAuth(app), authMod };
}

export async function createSession(idToken: string) {
  const res = await fetch("/api/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) throw new Error("Could not start session");
}

export async function signOutEverywhere() {
  await fetch("/api/session", { method: "DELETE" });
  const { auth, authMod } = await getFirebaseAuth();
  await authMod.signOut(auth);
}
