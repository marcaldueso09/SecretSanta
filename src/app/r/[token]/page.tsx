import Link from "next/link";
import { notFound } from "next/navigation";
import { ViralFooter } from "@/components/ViralFooter";
import { loadByParticipantToken, markSeen } from "@/lib/groups";
import { Reveal } from "./Reveal";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

export default async function RevealPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ org?: string }> }) {
  const { token } = await params;
  const { org } = await searchParams;
  const ctx = await loadByParticipantToken(token);
  if (!ctx) notFound();
  const { me, group, target, unlocked } = ctx;

  if (!target) {
    return <Card  className="mt-8"><h1 className="text-2xl font-bold">Hi {me.name}</h1><p>Names haven&apos;t been drawn yet. Check back soon.</p></Card>;
  }
  // Mark seen only when they actually tap to reveal (see Reveal), not on page load.
  return (
    <div className="space-y-6 pt-6">
      <h1 className="text-2xl font-bold">Hi {me.name}, you&apos;re Secret Santa for…</h1>
      <Reveal targetName={target.name} seenAction={async () => { "use server"; await markSeen(me.id); }} />
      <p className="text-center text-sm">{[group.name, group.exchangeDate, group.budget && `Budget ${group.budget}`].filter(Boolean).join(" · ")}</p>
      {unlocked && (
        <div className="flex flex-col gap-3">
          <Button asChild variant="secondary"><Link href={`/r/${token}/wishlist`}>Wishlists</Link></Button>
        </div>
      )}
      {org && org === group.adminToken && (
        <Card  className="space-y-2 text-center">
          <p className="font-semibold text-evergreen">Names are drawn!</p>
          <p className="text-sm">Now send everyone else their own private link from your dashboard.</p>
          <Button asChild><Link href={`/g/${org}`}>Go to my dashboard</Link></Button>
        </Card>
      )}
      <ViralFooter />
    </div>
  );
}
