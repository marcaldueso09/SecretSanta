"use client";
import { useRef } from "react";
import { FREE_PARTICIPANT_LIMIT } from "@/lib/entitlements";

export type Person = { name: string; email: string };

export function NamesInput({ people, onChange }: { people: Person[]; onChange: (p: Person[]) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const filled = people.filter((p) => p.name.trim()).length;
  const update = (i: number, patch: Partial<Person>) => onChange(people.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const add = () => {
    onChange([...people, { name: "", email: "" }]);
    setTimeout(() => refs.current[people.length]?.focus(), 0);
  };
  const remove = (i: number) => onChange(people.length > 1 ? people.filter((_, j) => j !== i) : [{ name: "", email: "" }]);

  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {people.map((p, i) => (
          <li key={i} className="card !p-3 space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-evergreen">{i + 1}</span>
              <input
                ref={(el) => { refs.current[i] = el; }}
                className="input"
                aria-label={`Name of person ${i + 1}`}
                placeholder="Name"
                value={p.name}
                onChange={(e) => update(i, { name: e.target.value })}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (p.name.trim()) add(); } }}
              />
              <button type="button" aria-label={`Remove person ${i + 1}`} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl text-berry" onClick={() => remove(i)}>×</button>
            </div>
            <input
              className="input !min-h-10 text-sm"
              type="email"
              aria-label={`Email of person ${i + 1} (optional)`}
              placeholder="Email (optional, we'll send their link)"
              value={p.email}
              onChange={(e) => update(i, { email: e.target.value })}
            />
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-secondary w-full" onClick={add}>+ Add person</button>
      <p className={`text-sm font-semibold ${filled > FREE_PARTICIPANT_LIMIT ? "text-berry" : "text-evergreen"}`}>{filled} / {FREE_PARTICIPANT_LIMIT} free</p>
    </div>
  );
}
