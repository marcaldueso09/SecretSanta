import Link from "next/link";
import { FREE_PARTICIPANT_LIMIT, UNLOCK_PRICE_USD } from "@/lib/entitlements";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export const metadata = { title: "Pricing" };
export default function Pricing() {
  return (
    <div className="space-y-6 pt-6">
      <h1 className="text-3xl font-bold">Simple pricing</h1>
      <div className="grid gap-4">
        <Card as="section"  className="space-y-2">
          <h2 className="text-xl font-bold">Free</h2>
          <p className="font-display text-3xl text-evergreen">$0</p>
          <ul className="list-disc pl-5 text-sm"><li>Up to {FREE_PARTICIPANT_LIMIT} people per group</li><li>Private reveal link for everyone</li><li>No accounts for your friends</li></ul>
        </Card>
        <Card as="section"  className="space-y-2 border-2 border-gold">
          <h2 className="text-xl font-bold">Unlock</h2>
          <p className="font-display text-3xl text-evergreen">${UNLOCK_PRICE_USD} <span className="text-base">one time</span></p>
          <ul className="list-disc pl-5 text-sm"><li>Unlimited people</li><li>Exclusions</li><li>Wishlists with gift links</li><li>Covers all your groups, no subscription</li><li>14-day refund</li></ul>
        </Card>
      </div>
      <Button asChild className="w-full"><Link href="/new">Start your group</Link></Button>
    </div>
  );
}
