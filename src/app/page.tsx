import Link from "next/link";
import { Card } from "@/components/ui/card";
import { GiftIllustration } from "@/components/GiftIllustration";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="space-y-8 pt-6">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold leading-tight">Secret Santa, sorted in 60 seconds.</h1>
        <p className="text-lg">No signup for your friends. Free up to 6 people. Everyone gets a private link.</p>
        <Button asChild className="w-full sm:w-auto"><Link href="/new">Start your group</Link></Button>
        <GiftIllustration className="mx-auto mt-4 w-full max-w-xs" />
      </section>
      <ol className="grid gap-3">
        {[
          ["1", "Add names", "One row per person. Add an email if you want us to send their link."],
          ["2", "Draw", "Everyone is matched at random and no one gets themselves. Keeping couples apart is part of the $5 unlock."],
          ["3", "Share private links", "You see your own match right away. Everyone else taps their own link."],
        ].map(([n, t, d]) => (
          <Card as="li" key={n}  className="flex gap-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-evergreen">{n}</span>
            <span><strong className="text-evergreen">{t}</strong><br />{d}</span>
          </Card>
        ))}
      </ol>
      <Card as="section"  className="border-2 border-dashed border-gold text-center">
        <p className="text-sm uppercase tracking-wide text-evergreen/70">A sample reveal</p>
        <p className="mt-2 font-display text-2xl text-evergreen">You&apos;re Secret Santa for Sam</p>
        <p className="text-sm">Budget $20 · Dec 20</p>
      </Card>
      <Card as="section"  className="space-y-2">
        <h2 className="text-xl font-bold">Free up to 6. $5 once for more.</h2>
        <p className="text-sm">Bigger groups, exclusions and wishlists with gift links, for all your groups. No subscription, 14-day refund. <Link className="underline" href="/pricing">See pricing</Link></p>
      </Card>
      <nav aria-label="Guides" className="space-y-1 text-sm">
        <p className="font-semibold text-evergreen">Guides</p>
        <ul className="space-y-1">
          <li><Link className="underline" href="/secret-santa-generator">Secret Santa generator</Link></li>
          <li><Link className="underline" href="/secret-santa-generator-with-exclusions">Generator with exclusions</Link></li>
          <li><Link className="underline" href="/secret-santa-wishlist">Wishlists with gift links</Link></li>
          <li><Link className="underline" href="/secret-santa-for-work">Office Secret Santa</Link></li>
        </ul>
      </nav>
    </div>
  );
}
