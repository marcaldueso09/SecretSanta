import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE } from "@/lib/site";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1F4D3A" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE.baseUrl),
  openGraph: { siteName: SITE.name, type: "website" },
  twitter: { card: "summary_large_image" },
  title: "Secret Santa, sorted in 60 seconds",
  description: "A calm Secret Santa organizer. No accounts for your friends, no spam. Free up to 6 people.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      {/* TrustMRR tracker snippet: paste it here once Marc has it. */}
      <body className="min-h-screen antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-evergreen">Skip to content</a>
        <header className="mx-auto flex max-w-xl items-center justify-between px-5 py-4">
          <Link href="/" className="font-display text-xl font-bold text-evergreen">{SITE.name}</Link>
          <Link href="/new" className="text-sm font-semibold text-berry">Start a group</Link>
        </header>
        <main id="main" className="mx-auto max-w-xl px-5 pb-12">{children}</main>
        <footer className="mx-auto flex max-w-xl flex-wrap gap-x-5 gap-y-2 px-5 pb-16 text-sm text-muted">
          <Link href="/pricing">Pricing</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/refunds">Refunds</Link><Link href="/contact">Contact</Link>
        </footer>
      </body>
    </html>
  );
}
