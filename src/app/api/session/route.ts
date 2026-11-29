import { NextResponse } from "next/server";
import { SESSION_COOKIE, authEnabled } from "@/lib/auth/config";
import { verifyIdToken } from "@/lib/auth/verify";

/** Exchange a Firebase ID token for an httpOnly session cookie. */
export async function POST(req: Request) {
  if (!authEnabled) return NextResponse.json({ ok: true, demo: true });
  const { idToken } = (await req.json().catch(() => ({}))) as { idToken?: string };
  if (!idToken) return NextResponse.json({ error: "idToken required" }, { status: 400 });

  try {
    const payload = await verifyIdToken(idToken);
    const maxAge = Math.max(0, (payload.exp ?? 0) - Math.floor(Date.now() / 1000));
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
