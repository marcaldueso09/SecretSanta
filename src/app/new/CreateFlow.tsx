"use client";
import { useActionState, useState } from "react";
import { createGroupAction } from "@/app/actions";
import { Submit } from "@/components/Submit";
import { FREE_PARTICIPANT_LIMIT, UNLOCK_PRICE_USD } from "@/lib/entitlements";

export function CreateFlow() {
  const [step, setStep] = useState(1);
  const [state, action] = useActionState(createGroupAction, undefined);
  const [v, setV] = useState({ organizerEmail: "", name: "", exchangeDate: "", budget: "", people: "" });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });
  const names = v.people.split("\n").map((l) => l.trim()).filter(Boolean);
  const over = names.length > FREE_PARTICIPANT_LIMIT;

  return (
    <form action={action} className="space-y-5 pt-4">
      <p className="text-sm font-semibold text-evergreen">Step {step} of 3</p>
      {/* Values live in hidden inputs so every step's data is submitted. */}
      {Object.entries(v).map(([k, val]) => <input key={k} type="hidden" name={k} value={val} />)}

      {step === 1 && (
        <section className="space-y-4">
          <h1 className="text-3xl font-bold">Name your group</h1>
          <label className="block">Group name<input className="input mt-1" value={v.name} onChange={set("name")} placeholder="Office gift swap" /></label>
          <label className="block">Date (optional)<input type="date" className="input mt-1" value={v.exchangeDate} onChange={set("exchangeDate")} /></label>
          <label className="block">Budget (optional)<input className="input mt-1" value={v.budget} onChange={set("budget")} placeholder="$20" /></label>
          <label className="block">Your email<input type="email" className="input mt-1" value={v.organizerEmail} onChange={set("organizerEmail")} placeholder="you@example.com" />
            <span className="text-sm text-evergreen/70">Only used for your organizer dashboard link.</span></label>
          <button type="button" className="btn btn-primary w-full" disabled={!v.name.trim() || !v.organizerEmail.includes("@")} onClick={() => setStep(2)}>Next</button>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <h1 className="text-3xl font-bold">Who&apos;s playing?</h1>
          <label className="block">One name per line. Email is optional, add it after the name.
            <textarea className="input mt-1 min-h-40 py-3" value={v.people} onChange={set("people")} placeholder={"Ana\nBen ben@example.com\nCleo"} /></label>
          <p className={`text-sm font-semibold ${over ? "text-berry" : "text-evergreen"}`}>{names.length} / {FREE_PARTICIPANT_LIMIT} free</p>
          {over && <p className="card text-sm">More than {FREE_PARTICIPANT_LIMIT} people needs the ${UNLOCK_PRICE_USD} unlock. Your draw is saved for free groups only, so trim the list to continue. (Checkout comes before launch.)</p>}
          <div className="flex gap-3">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
            <button type="button" className="btn btn-primary flex-1" disabled={names.length < 2 || over} onClick={() => setStep(3)}>Next</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4">
          <h1 className="text-3xl font-bold">Ready to draw?</h1>
          <div className="card">
            <p className="font-display text-xl text-evergreen">{v.name}</p>
            <p className="text-sm">{[v.exchangeDate, v.budget && `Budget ${v.budget}`].filter(Boolean).join(" · ") || "No date or budget set"}</p>
            <p className="mt-2 text-sm">{names.join(", ")}</p>
          </div>
          {state?.error && <p role="alert" className="text-berry">{state.error}</p>}
          <div className="flex gap-3">
            <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
            <Submit className="btn btn-primary flex-1">Draw names</Submit>
          </div>
        </section>
      )}
      {step < 3 && state?.error && <p role="alert" className="text-berry">{state.error}</p>}
    </form>
  );
}
