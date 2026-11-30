import { NextResponse } from "next/server";
import { applyPaymentEvent } from "@/lib/groups";
import { getPaymentProvider } from "@/lib/payments";

export async function POST(req: Request) {
  const provider = getPaymentProvider();
  const raw = await req.text(); // raw body: signatures are computed over exact bytes
  let evt;
  try {
    evt = await provider.parseWebhook(req.headers, raw);
  } catch {
    return new NextResponse("Invalid signature", { status: 401 });
  }
  if (evt) await applyPaymentEvent(provider.name, evt);
  return NextResponse.json({ ok: true });
}
