"use client";
import { useRef } from "react";
import { FREE_PARTICIPANT_LIMIT } from "@/lib/entitlements";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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
          <Card as="li" key={i}  className="!p-3 space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-evergreen">{i + 1}</span>
              <Input
                ref={(el) => { refs.current[i] = el; }}
                aria-label={`Name of person ${i + 1}`}
                placeholder="Name"
                value={p.name}
                onChange={(e) => update(i, { name: e.target.value })}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (p.name.trim()) add(); } }}
              />
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove person ${i + 1}`} className="shrink-0" onClick={() => remove(i)}>×</Button>
            </div>
            <Input
              className="min-h-10 text-sm"
              type="email"
              aria-label={`Email of person ${i + 1} (optional)`}
              placeholder="Email (optional, we'll send their link)"
              value={p.email}
              onChange={(e) => update(i, { email: e.target.value })}
            />
          </Card>
        ))}
      </ul>
      <Button type="button" variant="secondary" className="w-full" onClick={add}>+ Add person</Button>
      <p className={`text-sm font-semibold ${filled > FREE_PARTICIPANT_LIMIT ? "text-berry" : "text-evergreen"}`}>{filled} / {FREE_PARTICIPANT_LIMIT} free</p>
    </div>
  );
}
