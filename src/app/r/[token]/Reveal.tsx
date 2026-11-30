"use client";
import { useState } from "react";

export function Reveal({ targetName, seenAction }: { targetName: string; seenAction: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button className="btn btn-primary h-40 w-full text-xl" onClick={() => { setOpen(true); void seenAction(); }}>
        Tap to reveal
      </button>
    );
  return (
    <div className="flip card border-2 border-gold py-10 text-center">
      <p className="font-display text-4xl font-bold text-evergreen">{targetName}</p>
      <p className="mt-2 text-sm">Keep it secret 🤫</p>
    </div>
  );
}
