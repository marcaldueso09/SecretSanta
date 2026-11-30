import { ImageResponse } from "next/og";
import { GiftIllustration } from "@/components/GiftIllustration";

export const runtime = "nodejs";

const clean = (v: string | null, max: number) => (v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);

/**
 * Invite card organizers can post in a group chat. It only ever shows the group's
 * name, date and budget. It never carries anyone's match.
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const name = clean(q.get("name"), 48) || "our gift swap";
  const date = clean(q.get("date"), 24);
  const budget = clean(q.get("budget"), 24);
  const details = [date && `On ${date}`, budget && `Budget ${budget}`].filter(Boolean).join("  ·  ");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#FBF7F0", color: "#1F4D3A" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", width: 140, height: 16, background: "#C8374B", borderRadius: 8, marginBottom: 48 }} />
          <div style={{ display: "flex", fontSize: 40, color: "#C8374B", fontWeight: 700, marginBottom: 20 }}>Secret Santa is on!</div>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, lineHeight: 1.05 }}>{name}</div>
          {details && <div style={{ display: "flex", fontSize: 38, marginTop: 32, color: "#1D2B24" }}>{details}</div>}
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <GiftIllustration width={480} height={390} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 40, color: "#1D2B24" }}>Watch for your private link. No signup needed.</div>
          <div style={{ display: "flex", marginTop: 36, alignItems: "center" }}>
            <div style={{ display: "flex", background: "#E9B44C", fontSize: 30, fontWeight: 700, padding: "14px 32px", borderRadius: 999 }}>Secret Santa</div>
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1080 },
  );
}
