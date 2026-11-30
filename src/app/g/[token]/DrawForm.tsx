"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/actions";
import { Submit } from "@/components/Submit";

export function DrawForm({ action, people }: { action: (s: FormState, f: FormData) => Promise<FormState>; people: { id: string; name: string }[] }) {
  const [state, run] = useActionState(action, undefined);
  return (
    <form action={run} className="space-y-3">
      <fieldset className="space-y-1">
        <legend className="font-semibold text-evergreen">Which one are you?</legend>
        <p className="text-sm">Pick your own name. After the draw you&apos;ll go straight to your private page to see who you got.</p>
        <div className="grid gap-2 pt-1">
          {people.map((p) => (
            <label key={p.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-[#d9d2c3] bg-white px-3 has-[:checked]:border-evergreen has-[:checked]:bg-gold/20">
              <input type="radio" name="me" value={p.id} required className="h-5 w-5 accent-[#1f4d3a]" />
              {p.name}
            </label>
          ))}
        </div>
      </fieldset>
      {state?.error && <p role="alert" className="text-berry">{state.error}</p>}
      <Submit>Draw names and show me my match</Submit>
    </form>
  );
}
