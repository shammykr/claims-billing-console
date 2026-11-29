import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claims Billing Console",
  description: "Browse insurance claims, statuses, and denial reasons.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
