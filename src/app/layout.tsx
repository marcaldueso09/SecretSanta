import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Secret Santa, sorted in 60 seconds",
  description: "A calm Secret Santa organizer. No accounts for your friends, no spam. Free up to 6 people.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        {/* TrustMRR tracker snippet: paste it here once Marc has it. */}
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen antialiased">
        <header className="mx-auto flex max-w-xl items-center justify-between px-5 py-4">
          <Link href="/" className="font-display text-xl font-bold text-evergreen">{SITE.name}</Link>
          <Link href="/new" className="text-sm font-semibold text-berry">Start</Link>
        </header>
        <main className="mx-auto max-w-xl px-5 pb-12">{children}</main>
        <footer className="mx-auto flex max-w-xl flex-wrap gap-x-5 gap-y-2 px-5 pb-16 text-sm text-evergreen/80">
          <Link href="/pricing">Pricing</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/refunds">Refunds</Link><Link href="/contact">Contact</Link>
        </footer>
      </body>
    </html>
  );
}
