import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, authEnabled } from "@/lib/auth/config";
import { verifyIdToken } from "@/lib/auth/verify";

const PUBLIC_PATHS = ["/login", "/api/session", "/api/vitals"];

export async function middleware(req: NextRequest) {
  if (!authEnabled) return NextResponse.next();

  const { pathname, search } = req.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      await verifyIdToken(token);
      return NextResponse.next();
    } catch {
      // fall through: expired or invalid
    }
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ errors: [{ message: "Unauthenticated" }] }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
