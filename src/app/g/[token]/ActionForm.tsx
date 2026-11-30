"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/actions";
import { Submit } from "@/components/Submit";
import { Input } from "@/components/ui/input";

export function ActionForm({
  action, fields = [], submit,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  fields?: { name: string; placeholder: string; type?: string }[];
  submit: string;
}) {
  const [state, run] = useActionState(action, undefined);
  return (
    <form action={run} className="space-y-3">
      {fields.map((f) => <Input key={f.name} name={f.name} type={f.type ?? "text"} placeholder={f.placeholder} />)}
      {state?.error && <p role="alert" className="text-berry">{state.error}</p>}
      <Submit>{submit}</Submit>
    </form>
  );
}
