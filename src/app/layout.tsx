import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Secret Santa, sorted in 60 seconds",
  description: "A calm Secret Santa organizer. No accounts for your friends, no spam. Free up to 6 people.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen antialiased">
        <header className="mx-auto flex max-w-xl items-center justify-between px-5 py-4">
          <Link href="/" className="font-display text-xl font-bold text-evergreen">Ribbon &amp; Tag</Link>
          <Link href="/new" className="text-sm font-semibold text-berry">Start</Link>
        </header>
        <main className="mx-auto max-w-xl px-5 pb-24">{children}</main>
      </body>
    </html>
  );
}
