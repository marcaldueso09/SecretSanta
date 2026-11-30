import Link from "next/link";
import { notFound } from "next/navigation";
import { ViralFooter } from "@/components/ViralFooter";
import { loadByParticipantToken, markSeen } from "@/lib/groups";
import { Reveal } from "./Reveal";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

export default async function RevealPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ctx = await loadByParticipantToken(token);
  if (!ctx) notFound();
  const { me, group, target, unlocked } = ctx;

  if (!target) {
    return <div className="card mt-8"><h1 className="text-2xl font-bold">Hi {me.name}</h1><p>Names haven&apos;t been drawn yet. Check back soon.</p></div>;
  }
  // Mark seen only when they actually tap to reveal (see Reveal), not on page load.
  return (
    <div className="space-y-6 pt-6">
      <h1 className="text-2xl font-bold">Hi {me.name}, you&apos;re Secret Santa for…</h1>
      <Reveal targetName={target.name} seenAction={async () => { "use server"; await markSeen(me.id); }} />
      <p className="text-center text-sm">{[group.name, group.exchangeDate, group.budget && `Budget ${group.budget}`].filter(Boolean).join(" · ")}</p>
      {unlocked && (
        <div className="flex flex-col gap-3">
          <Link className="btn btn-secondary" href={`/r/${token}/wishlist`}>Wishlists</Link>
        </div>
      )}
      <ViralFooter />
    </div>
  );
}
