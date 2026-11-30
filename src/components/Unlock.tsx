import { startUnlockAction } from "@/app/actions";
import { UNLOCK_PRICE_USD } from "@/lib/entitlements";
import { Submit } from "./Submit";

export function UnlockCard({ token, reason }: { token?: string; reason?: string }) {
  return (
    <div className="card border-2 border-gold space-y-3">
      <h3 className="text-xl font-bold">Unlock for ${UNLOCK_PRICE_USD}, one time</h3>
      {reason && <p className="text-sm">{reason}</p>}
      <ul className="list-disc pl-5 text-sm">
        <li>Unlimited people</li>
        <li>Exclusions (keep couples from drawing each other)</li>
        <li>Wishlists with gift links</li>
        <li>Covers every group you organize. No subscription.</li>
      </ul>
      {token && (
        <form action={startUnlockAction.bind(null, token)}>
          <Submit>Unlock for ${UNLOCK_PRICE_USD}</Submit>
        </form>
      )}
    </div>
  );
}
