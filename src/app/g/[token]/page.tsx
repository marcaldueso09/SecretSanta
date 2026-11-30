import { notFound } from "next/navigation";
import { addPersonAction, drawAction, removePersonAction, saveExclusionsAction } from "@/app/actions";
import { Submit } from "@/components/Submit";
import { UnlockCard } from "@/components/Unlock";
import { UnlockDialog } from "@/components/UnlockDialog";
import { ActionForm } from "./ActionForm";
import { DrawForm } from "./DrawForm";
import { CopyButton } from "./CopyButton";
import { FREE_PARTICIPANT_LIMIT } from "@/lib/entitlements";
import { loadGroupByAdmin } from "@/lib/groups";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

export default async function Dashboard({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ paid?: string }> }) {
  const { token } = await params;
  const { paid } = await searchParams;
  const data = await loadGroupByAdmin(token);
  if (!data) notFound();
  const { group, org, people } = data;
  const base = process.env.APP_URL ?? "";
  const drawn = !!group.drawnAt;
  const overFree = !org.unlocked && people.length > FREE_PARTICIPANT_LIMIT;
  const atFreeLimit = !org.unlocked && people.length >= FREE_PARTICIPANT_LIMIT;
  const exSet = new Set(data.exclusions.map((e) => `${e.giverId}:${e.receiverId}`));
  const cardUrl = `/api/share-card?${new URLSearchParams({ name: group.name, ...(group.exchangeDate ? { date: group.exchangeDate } : {}), ...(group.budget ? { budget: group.budget } : {}) }).toString()}`;
  const inviteText = (p: { name: string; token: string }) => `Hi ${p.name}! Here's your private Secret Santa link for ${group.name}: ${base}/r/${p.token}`;

  return (
    <div className="space-y-6 pt-4">
      <div>
        <h1 className="text-3xl font-bold">{group.name}</h1>
        <p className="text-sm">{[group.exchangeDate, group.budget && `Budget ${group.budget}`].filter(Boolean).join(" · ")}</p>
        <p className="mt-2 text-sm text-evergreen/70">Bookmark this page. It&apos;s your organizer link, keep it private. You can&apos;t see who drew whom, that stays a surprise.</p>
      </div>

      {paid && (org.unlocked
        ? <Card as="p"  className="border-2 border-gold">Unlocked, thank you! Everything is available for all your groups.</Card>
        : <Card as="p" >Confirming your payment… refresh in a few seconds.</Card>)}

      <section className="space-y-2">
        <h2 className="text-xl font-bold">People ({people.length}{org.unlocked ? "" : ` / ${FREE_PARTICIPANT_LIMIT} free`})</h2>
        <ul className="space-y-2">
          {people.map((p) => (
            <Card as="li" key={p.id}  className="space-y-2">
              <div className="flex items-center justify-between">
                <strong>{p.name}</strong>
                <span className={`text-sm ${p.seenAt ? "text-evergreen" : "text-evergreen/60"}`}>{!drawn ? "Not drawn yet" : p.seenAt ? "Seen ✓" : "Not yet seen"}</span>
              </div>
              {drawn && (
                <div className="flex flex-wrap gap-2">
                  <CopyButton text={`${base}/r/${p.token}`} label="Copy link" />
                  <CopyButton text={inviteText(p)} label="Copy invite message" />
                </div>
              )}
              {!drawn && (
                <form action={removePersonAction.bind(null, token, p.id)}><Button variant="link" size="link">Remove</Button></form>
              )}
            </Card>
          ))}
        </ul>
      </section>

      {!drawn && people.length >= 2 && (
        overFree
          ? <UnlockCard token={token} reason={`${people.length} people is over the free limit of ${FREE_PARTICIPANT_LIMIT}. Unlock to draw.`} />
          : <Card  className="space-y-3"><p className="text-sm">Everything set? Exclusions (below) must be saved before you draw.</p><DrawForm action={drawAction.bind(null, token)} people={people.map((p) => ({ id: p.id, name: p.name }))} /></Card>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Add a person</h2>
        {atFreeLimit ? (
          <UnlockCard token={token} reason={`You've reached ${FREE_PARTICIPANT_LIMIT} people, the free limit.`} />
        ) : (
          <ActionForm action={addPersonAction.bind(null, token)} fields={[{ name: "name", placeholder: "Name" }, { name: "email", placeholder: "Email (optional)", type: "email" }]} submit="Add person" />
        )}
        {drawn && <p className="text-sm text-evergreen/70">Adding someone after the draw only changes two matches. Everyone else keeps theirs.</p>}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Exclusions {!org.unlocked && "🔒"}</h2>
        {!org.unlocked ? (
          <div className="flex flex-wrap items-center gap-3"><p className="text-sm">Keep partners from drawing each other.</p><UnlockDialog trigger="Unlock exclusions"><UnlockCard token={token} reason="Exclusions stop people drawing a partner or someone they can't buy for." /></UnlockDialog></div>
        ) : drawn ? (
          <p className="text-sm">Exclusions can only be set before the draw.</p>
        ) : (
          <form action={async (fd: FormData) => { "use server"; await saveExclusionsAction(token, undefined, fd); }} className="space-y-2">
            {people.map((g) => (
              <Card as="fieldset" key={g.id} >
                <legend className="px-1 font-semibold">{g.name} can&apos;t draw</legend>
                <div className="flex flex-wrap gap-3">
                  {people.filter((r) => r.id !== g.id).map((r) => (
                    <label key={r.id} className="flex min-h-12 items-center gap-2"><input type="checkbox" name="pair" value={`${g.id}:${r.id}`} defaultChecked={exSet.has(`${g.id}:${r.id}`)} />{r.name}</label>
                  ))}
                </div>
              </Card>
            ))}
            <Submit variant="secondary">Save exclusions</Submit>
          </form>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold">Invite card</h2>
        <p className="text-sm">A picture for your group chat. It shows the group name, date and budget, never anyone&apos;s match.</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary" size="sm">
            <a href={cardUrl} target="_blank" rel="noopener noreferrer">View invite card</a>
          </Button>
          <CopyButton text={`${base}${cardUrl}`} label="Copy image link" />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold">Wishlists {!org.unlocked && "🔒"}</h2>
        {org.unlocked ? <p className="text-sm">Participants can add wishlists from their private link.</p> : <div className="flex flex-wrap items-center gap-3"><p className="text-sm">Everyone can add gift ideas and links.</p><UnlockDialog trigger="Unlock wishlists"><UnlockCard token={token} reason="Wishlists with gift links are part of the unlock." /></UnlockDialog></div>}
      </section>
    </div>
  );
}
