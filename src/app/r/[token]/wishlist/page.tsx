import Link from "next/link";
import { notFound } from "next/navigation";
import { addWishlistAction, deleteWishlistAction, reserveAction } from "@/app/actions";
import { ViralFooter } from "@/components/ViralFooter";
import { loadByParticipantToken, wishlistFor } from "@/lib/groups";
import { ActionForm } from "@/app/g/[token]/ActionForm";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

export default async function Wishlist({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ctx = await loadByParticipantToken(token);
  if (!ctx) notFound();
  if (!ctx.unlocked) {
    return <Card  className="mt-8"><p>Wishlists aren&apos;t enabled for this group. Ask your organizer.</p><Link className="underline" href={`/r/${token}`}>Back</Link></Card>;
  }
  const mine = await wishlistFor(ctx.me.id);
  const theirs = ctx.target ? await wishlistFor(ctx.target.id) : [];

  return (
    <div className="space-y-8 pt-6">
      <Link href={`/r/${token}`} className="text-sm underline">← Back</Link>
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">My wishlist</h1>
        {mine.map((i) => (
          <Card key={i.id}  className="flex items-start justify-between gap-3">
            <div>
              <strong>{i.title}</strong>
              {i.note && <p className="text-sm">{i.note}</p>}
              {i.url && <a className="text-sm text-berry underline" href={i.url} target="_blank" rel="noopener noreferrer nofollow">Link</a>}
            </div>
            <form action={deleteWishlistAction.bind(null, token, i.id)}><Button variant="link" size="link">Remove</Button></form>
          </Card>
        ))}
        <ActionForm action={addWishlistAction.bind(null, token)} submit="Add item" fields={[
          { name: "title", placeholder: "What would you like?" },
          { name: "url", placeholder: "Link (optional)" },
          { name: "note", placeholder: "Size, colour, note (optional)" },
        ]} />
      </section>
      {ctx.target && (
        <section className="space-y-3">
          <h2 className="text-2xl font-bold">{ctx.target.name}&apos;s wishlist</h2>
          {theirs.length === 0 && <p className="text-sm">Nothing yet.</p>}
          {theirs.map((i) => (
            <Card key={i.id}  className="space-y-2">
              <strong>{i.title}</strong>
              {i.note && <p className="text-sm">{i.note}</p>}
              {i.url && <a className="block text-sm text-berry underline" href={i.url} target="_blank" rel="noopener noreferrer nofollow">Link</a>}
              <form action={reserveAction.bind(null, token, i.id)}>
                <Button variant="secondary" size="sm">
                  {i.reservedById === ctx.me.id ? "You're getting this ✓ (undo)" : i.reservedById ? "Someone else has this" : "I'll get this"}
                </Button>
              </form>
            </Card>
          ))}
        </section>
      )}
      <ViralFooter />
    </div>
  );
}
