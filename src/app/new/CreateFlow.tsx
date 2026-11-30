"use client";
import { useActionState, useState } from "react";
import { createGroupAction } from "@/app/actions";
import { Submit } from "@/components/Submit";
import { NamesInput, type Person } from "./NamesInput";
import { FREE_PARTICIPANT_LIMIT, UNLOCK_PRICE_USD } from "@/lib/entitlements";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function CreateFlow() {
  const [step, setStep] = useState(1);
  const [state, action] = useActionState(createGroupAction, undefined);
  const [v, setV] = useState({ organizerEmail: "", name: "", exchangeDate: "", budget: "" });
  const [people, setPeople] = useState<Person[]>([{ name: "", email: "" }, { name: "", email: "" }]);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });
  const filledPeople = people.filter((p) => p.name.trim());
  const names = filledPeople.map((p) => p.name.trim());
  const over = names.length > FREE_PARTICIPANT_LIMIT;

  return (
    <form action={action} className="space-y-5 pt-4">
      <p className="text-sm font-semibold text-evergreen">Step {step} of 3</p>
      {/* Values live in hidden inputs so every step's data is submitted. */}
      {Object.entries(v).map(([k, val]) => <input key={k} type="hidden" name={k} value={val} />)}
      <input type="hidden" name="people" value={JSON.stringify(filledPeople)} />

      {step === 1 && (
        <section className="space-y-4">
          <h1 className="text-3xl font-bold">Name your group</h1>
          <label className="block">Group name<Input className="mt-1" value={v.name} onChange={set("name")} placeholder="Office gift swap" /></label>
          <label className="block">Date (optional)<Input type="date" className="mt-1" value={v.exchangeDate} onChange={set("exchangeDate")} /></label>
          <label className="block">Budget (optional)<Input className="mt-1" value={v.budget} onChange={set("budget")} placeholder="$20" /></label>
          <label className="block">Your email<Input type="email" className="mt-1" value={v.organizerEmail} onChange={set("organizerEmail")} placeholder="you@example.com" />
            <span className="text-sm text-evergreen/70">Only used for your organizer dashboard link.</span></label>
          <Button type="button" className="w-full" disabled={!v.name.trim() || !v.organizerEmail.includes("@")} onClick={() => setStep(2)}>Next</Button>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <h1 className="text-3xl font-bold">Who&apos;s playing?</h1>
          <NamesInput people={people} onChange={setPeople} />
          {over && <Card as="p"  className="text-sm">More than {FREE_PARTICIPANT_LIMIT} people needs the ${UNLOCK_PRICE_USD} one-time unlock. Set everything up now and unlock when you&apos;re ready to draw.</Card>}
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => setStep(1)}>Back</Button>
            <Button type="button" className="flex-1" disabled={names.length < 2} onClick={() => setStep(3)}>Next</Button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4">
          <h1 className="text-3xl font-bold">Ready to go?</h1>
          <Card >
            <p className="font-display text-xl text-evergreen">{v.name}</p>
            <p className="text-sm">{[v.exchangeDate, v.budget && `Budget ${v.budget}`].filter(Boolean).join(" · ") || "No date or budget set"}</p>
            <p className="mt-2 text-sm">{names.join(", ")}</p>
          </Card>
          {state?.error && <p role="alert" className="text-berry">{state.error}</p>}
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => setStep(2)}>Back</Button>
            <Submit className="flex-1">Create group</Submit>
          </div>
        </section>
      )}
      {step < 3 && state?.error && <p role="alert" className="text-berry">{state.error}</p>}
    </form>
  );
}
