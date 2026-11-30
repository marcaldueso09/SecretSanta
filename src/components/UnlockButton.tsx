"use client";
import { useActionState } from "react";
import { startUnlockAction } from "@/app/actions";
import { UNLOCK_PRICE_USD } from "@/lib/entitlements";
import { Submit } from "./Submit";

export function UnlockButton({ token }: { token: string }) {
  const [state, run] = useActionState(startUnlockAction.bind(null, token), undefined);
  return (
    <form action={run} className="space-y-2">
      {state?.error && <p role="alert" className="rounded-xl bg-berry/10 p-3 text-sm text-berry">{state.error}</p>}
      <Submit>Unlock for ${UNLOCK_PRICE_USD}</Submit>
    </form>
  );
}
