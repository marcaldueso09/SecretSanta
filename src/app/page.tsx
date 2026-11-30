import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-8 pt-6">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold leading-tight">Secret Santa, sorted in 60 seconds.</h1>
        <p className="text-lg">No signup for your friends. Free up to 6 people. Everyone gets a private link.</p>
        <Link href="/new" className="btn btn-primary w-full sm:w-auto">Start your group</Link>
      </section>
      <ol className="grid gap-3">
        {[
          ["1", "Add names", "Type them in, or paste a list."],
          ["2", "Draw", "No one gets themselves. Exclusions supported."],
          ["3", "Share private links", "Each person taps their own link to see their match."],
        ].map(([n, t, d]) => (
          <li key={n} className="card flex gap-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-evergreen">{n}</span>
            <span><strong className="text-evergreen">{t}</strong><br />{d}</span>
          </li>
        ))}
      </ol>
      <section className="card border-2 border-dashed border-gold text-center">
        <p className="text-sm uppercase tracking-wide text-evergreen/70">A sample reveal</p>
        <p className="mt-2 font-display text-2xl text-evergreen">You&apos;re Secret Santa for Sam</p>
        <p className="text-sm">Budget $20 · Dec 20</p>
      </section>
      <footer className="text-sm text-evergreen/70">One-time $5 unlock for bigger groups, exclusions and wishlists. No subscription.</footer>
    </div>
  );
}
