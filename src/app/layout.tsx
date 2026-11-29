import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { Monitoring } from "@/components/Monitoring";
import { SignOutButton } from "@/components/SignOutButton";
import { authEnabled } from "@/lib/auth/config";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Claims Billing Console", template: "%s · Claims Billing Console" },
  description: "Browse insurance claims, statuses, and denial reasons.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">
        <Monitoring />
        <AppHeader actions={authEnabled ? <SignOutButton /> : null} />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
