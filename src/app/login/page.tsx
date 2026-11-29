import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { authEnabled } from "@/lib/auth/config";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = searchParams.next?.startsWith("/") ? searchParams.next : "/claims";
  return (
    <div className="mx-auto max-w-sm pt-10">
      <Card title="Sign in" description="Billing team access only.">
        {authEnabled ? (
          <LoginForm next={next} />
        ) : (
          <p className="text-sm text-slate-700">
            Firebase Auth is not configured, so the app is running in demo mode with sign-in disabled. Set the{" "}
            <code>NEXT_PUBLIC_FIREBASE_*</code> env vars to enable it.
          </p>
        )}
      </Card>
    </div>
  );
}
