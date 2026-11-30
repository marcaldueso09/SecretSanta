import { NextResponse } from "next/server";
import { unlockOrganizer } from "@/lib/groups";

/** Dev-only stand-in for a payment provider's hosted checkout. */
export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production") return new NextResponse("Not found", { status: 404 });
  const u = new URL(req.url);
  const organizer = u.searchParams.get("organizer");
  const ret = u.searchParams.get("return");
  if (!organizer || !ret) return new NextResponse("Bad request", { status: 400 });
  await unlockOrganizer(organizer, `stub_${organizer}`);
  return NextResponse.redirect(ret);
}
